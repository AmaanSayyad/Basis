use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token_interface::{
    self, Mint, TokenAccount, TokenInterface, TransferChecked,
};

declare_id!("8yGXbmd68ZogVnjFpoSvb8ULLaZPSxf3oLNvgy2Dpaut");

const CONFIG_SEED: &[u8] = b"config";
const USER_SEED: &[u8] = b"user";
const POSITION_SEED: &[u8] = b"position";
const SECONDS_PER_YEAR: u128 = 365 * 24 * 60 * 60;
const BPS_DENOM: u128 = 10_000;
const TERM_COUNT: usize = 5;
const LOCK_SECONDS: [i64; TERM_COUNT] = [
    7 * 24 * 60 * 60,
    30 * 24 * 60 * 60,
    90 * 24 * 60 * 60,
    180 * 24 * 60 * 60,
    360 * 24 * 60 * 60,
];
const MAX_REWARD_BPS: u16 = 20_000;

#[program]
pub mod staking {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let config = &mut ctx.accounts.config;
        config.authority = ctx.accounts.authority.key();
        config.mint = ctx.accounts.mint.key();
        config.stake_vault = ctx.accounts.stake_vault.key();
        config.reward_vault = ctx.accounts.reward_vault.key();
        config.total_staked = 0;
        config.reward_bps = [0; TERM_COUNT];
        config.bump = ctx.bumps.config;
        Ok(())
    }

    pub fn set_reward_bps(ctx: Context<SetRewardBps>, reward_bps: [u16; TERM_COUNT]) -> Result<()> {
        for rate in reward_bps {
            require!(rate <= MAX_REWARD_BPS, StakeError::RateTooHigh);
        }
        ctx.accounts.config.reward_bps = reward_bps;
        Ok(())
    }

    pub fn fund_rewards(ctx: Context<FundRewards>, amount: u64) -> Result<()> {
        require!(amount > 0, StakeError::ZeroAmount);
        transfer_tokens(
            &ctx.accounts.token_program,
            &ctx.accounts.funder_ata,
            &ctx.accounts.reward_vault,
            &ctx.accounts.funder,
            &ctx.accounts.mint,
            amount,
            None,
        )
    }

    pub fn stake(ctx: Context<Stake>, amount: u64, term: u8) -> Result<()> {
        require!(amount > 0, StakeError::ZeroAmount);
        let term_index = term as usize;
        require!(term_index < TERM_COUNT, StakeError::BadTerm);

        let now = Clock::get()?.unix_timestamp;
        let lock_seconds = LOCK_SECONDS[term_index];
        let position_id = ctx.accounts.user_state.next_position_id;

        transfer_tokens(
            &ctx.accounts.token_program,
            &ctx.accounts.owner_ata,
            &ctx.accounts.stake_vault,
            &ctx.accounts.owner,
            &ctx.accounts.mint,
            amount,
            None,
        )?;

        let user_state = &mut ctx.accounts.user_state;
        if user_state.owner == Pubkey::default() {
            user_state.owner = ctx.accounts.owner.key();
            user_state.bump = ctx.bumps.user_state;
        }
        user_state.next_position_id = position_id
            .checked_add(1)
            .ok_or(StakeError::MathOverflow)?;

        let position = &mut ctx.accounts.position;
        position.owner = ctx.accounts.owner.key();
        position.id = position_id;
        position.amount = amount;
        position.reward_basis = amount;
        position.lock_seconds = lock_seconds;
        position.started_at = now;
        position.unlock_at = now
            .checked_add(lock_seconds)
            .ok_or(StakeError::MathOverflow)?;
        position.rate_bps = ctx.accounts.config.reward_bps[term_index];
        position.reward_paid = 0;
        position.reward_until = 0;
        position.principal_returned = false;
        position.bump = ctx.bumps.position;

        let config = &mut ctx.accounts.config;
        config.total_staked = config
            .total_staked
            .checked_add(amount)
            .ok_or(StakeError::MathOverflow)?;
        Ok(())
    }

    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        let paid = pay_rewards(
            &ctx.accounts.position,
            &ctx.accounts.reward_vault,
            &ctx.accounts.owner_ata,
            &ctx.accounts.config,
            &ctx.accounts.mint,
            &ctx.accounts.token_program,
        )?;
        let position = &mut ctx.accounts.position;
        position.reward_paid = position
            .reward_paid
            .checked_add(paid)
            .ok_or(StakeError::MathOverflow)?;
        close_if_settled(&mut ctx.accounts.position, &ctx.accounts.owner.to_account_info())?;
        Ok(())
    }

    pub fn unstake(ctx: Context<Unstake>) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(
            ctx.accounts.position.lock_seconds == 0 || now >= ctx.accounts.position.unlock_at,
            StakeError::StillLocked
        );
        require!(
            !ctx.accounts.position.principal_returned,
            StakeError::AlreadyUnstaked
        );

        let paid = pay_rewards(
            &ctx.accounts.position,
            &ctx.accounts.reward_vault,
            &ctx.accounts.owner_ata,
            &ctx.accounts.config,
            &ctx.accounts.mint,
            &ctx.accounts.token_program,
        )?;

        let amount = ctx.accounts.position.amount;
        let seeds: &[&[u8]] = &[
            CONFIG_SEED,
            ctx.accounts.config.mint.as_ref(),
            &[ctx.accounts.config.bump],
        ];
        transfer_tokens(
            &ctx.accounts.token_program,
            &ctx.accounts.stake_vault,
            &ctx.accounts.owner_ata,
            &ctx.accounts.config.to_account_info(),
            &ctx.accounts.mint,
            amount,
            Some(seeds),
        )?;

        let config = &mut ctx.accounts.config;
        config.total_staked = config
            .total_staked
            .checked_sub(amount)
            .ok_or(StakeError::MathOverflow)?;

        let position = &mut ctx.accounts.position;
        position.reward_paid = position
            .reward_paid
            .checked_add(paid)
            .ok_or(StakeError::MathOverflow)?;
        position.amount = 0;
        position.principal_returned = true;
        position.reward_until = if position.lock_seconds == 0 {
            now
        } else {
            now.min(position.unlock_at)
        };
        close_if_settled(
            &mut ctx.accounts.position,
            &ctx.accounts.owner.to_account_info(),
        )?;
        Ok(())
    }
}

fn pay_rewards<'info>(
    position: &Account<'info, Position>,
    reward_vault: &InterfaceAccount<'info, TokenAccount>,
    owner_ata: &InterfaceAccount<'info, TokenAccount>,
    config: &Account<'info, Config>,
    mint: &InterfaceAccount<'info, Mint>,
    token_program: &Interface<'info, TokenInterface>,
) -> Result<u64> {
    let now = Clock::get()?.unix_timestamp;
    let accrued = accrued_reward(position, now)?;
    let unpaid = accrued.saturating_sub(position.reward_paid);
    let payable = unpaid.min(reward_vault.amount);
    if payable == 0 {
        return Ok(0);
    }
    let seeds: &[&[u8]] = &[CONFIG_SEED, config.mint.as_ref(), &[config.bump]];
    transfer_tokens(
        token_program,
        reward_vault,
        owner_ata,
        &config.to_account_info(),
        mint,
        payable,
        Some(seeds),
    )?;
    Ok(payable)
}

fn accrued_reward(position: &Position, now: i64) -> Result<u64> {
    if position.rate_bps == 0 || position.reward_basis == 0 {
        return Ok(0);
    }
    let end = if position.reward_until > 0 {
        position.reward_until
    } else if position.lock_seconds == 0 {
        now
    } else {
        now.min(position.unlock_at)
    };
    let elapsed = end.saturating_sub(position.started_at).max(0) as u128;
    let reward = (position.reward_basis as u128)
        .checked_mul(position.rate_bps as u128)
        .and_then(|v| v.checked_mul(elapsed))
        .and_then(|v| v.checked_div(BPS_DENOM * SECONDS_PER_YEAR))
        .ok_or(StakeError::MathOverflow)?;
    u64::try_from(reward).map_err(|_| error!(StakeError::MathOverflow))
}

fn close_if_settled(position: &mut Account<Position>, owner: &AccountInfo) -> Result<()> {
    if !position.principal_returned {
        return Ok(());
    }
    let now = Clock::get()?.unix_timestamp;
    let accrued = accrued_reward(position, now)?;
    if position.reward_paid < accrued {
        return Ok(());
    }
    let position_info = position.to_account_info();
    let dest_lamports = owner.lamports();
    **owner.try_borrow_mut_lamports()? = dest_lamports
        .checked_add(position_info.lamports())
        .ok_or(StakeError::MathOverflow)?;
    **position_info.try_borrow_mut_lamports()? = 0;
    position_info.assign(&System::id());
    position_info.resize(0)?;
    Ok(())
}

fn transfer_tokens<'info>(
    token_program: &Interface<'info, TokenInterface>,
    from: &InterfaceAccount<'info, TokenAccount>,
    to: &InterfaceAccount<'info, TokenAccount>,
    authority: impl ToAccountInfo<'info>,
    mint: &InterfaceAccount<'info, Mint>,
    amount: u64,
    signer_seeds: Option<&[&[u8]]>,
) -> Result<()> {
    let accounts = TransferChecked {
        from: from.to_account_info(),
        mint: mint.to_account_info(),
        to: to.to_account_info(),
        authority: authority.to_account_info(),
    };
    if let Some(seeds) = signer_seeds {
        let signer_seeds = [seeds];
        let cpi = CpiContext::new_with_signer(
            token_program.to_account_info(),
            accounts,
            &signer_seeds,
        );
        token_interface::transfer_checked(cpi, amount, mint.decimals)
    } else {
        let cpi = CpiContext::new(token_program.to_account_info(), accounts);
        token_interface::transfer_checked(cpi, amount, mint.decimals)
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        init,
        payer = authority,
        space = 8 + Config::INIT_SPACE,
        seeds = [CONFIG_SEED, mint.key().as_ref()],
        bump
    )]
    pub config: Account<'info, Config>,
    #[account(
        init,
        payer = authority,
        associated_token::mint = mint,
        associated_token::authority = config,
        associated_token::token_program = token_program
    )]
    pub stake_vault: InterfaceAccount<'info, TokenAccount>,
    #[account(
        init,
        payer = authority,
        token::mint = mint,
        token::authority = config,
        token::token_program = token_program,
        seeds = [b"reward-vault", mint.key().as_ref()],
        bump
    )]
    pub reward_vault: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SetRewardBps<'info> {
    pub authority: Signer<'info>,
    #[account(
        mut,
        seeds = [CONFIG_SEED, config.mint.as_ref()],
        bump = config.bump,
        has_one = authority
    )]
    pub config: Account<'info, Config>,
}

#[derive(Accounts)]
pub struct FundRewards<'info> {
    #[account(mut)]
    pub funder: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED, mint.key().as_ref()],
        bump = config.bump,
        has_one = mint,
        has_one = reward_vault
    )]
    pub config: Account<'info, Config>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        mut,
        token::mint = mint,
        token::authority = funder,
        token::token_program = token_program
    )]
    pub funder_ata: InterfaceAccount<'info, TokenAccount>,
    #[account(mut)]
    pub reward_vault: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
}

#[derive(Accounts)]
pub struct Stake<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [CONFIG_SEED, mint.key().as_ref()],
        bump = config.bump,
        has_one = mint,
        has_one = stake_vault
    )]
    pub config: Account<'info, Config>,
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + UserState::INIT_SPACE,
        seeds = [USER_SEED, owner.key().as_ref()],
        bump
    )]
    pub user_state: Account<'info, UserState>,
    #[account(
        init,
        payer = owner,
        space = 8 + Position::INIT_SPACE,
        seeds = [
            POSITION_SEED,
            owner.key().as_ref(),
            &user_state.next_position_id.to_le_bytes()
        ],
        bump
    )]
    pub position: Account<'info, Position>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        mut,
        token::mint = mint,
        token::authority = owner,
        token::token_program = token_program
    )]
    pub owner_ata: InterfaceAccount<'info, TokenAccount>,
    #[account(mut)]
    pub stake_vault: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Claim<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED, mint.key().as_ref()],
        bump = config.bump,
        has_one = mint,
        has_one = reward_vault
    )]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [
            POSITION_SEED,
            owner.key().as_ref(),
            &position.id.to_le_bytes()
        ],
        bump = position.bump,
        has_one = owner
    )]
    pub position: Account<'info, Position>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        init_if_needed,
        payer = owner,
        associated_token::mint = mint,
        associated_token::authority = owner,
        associated_token::token_program = token_program
    )]
    pub owner_ata: InterfaceAccount<'info, TokenAccount>,
    #[account(mut)]
    pub reward_vault: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Unstake<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [CONFIG_SEED, mint.key().as_ref()],
        bump = config.bump,
        has_one = mint,
        has_one = stake_vault,
        has_one = reward_vault
    )]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [
            POSITION_SEED,
            owner.key().as_ref(),
            &position.id.to_le_bytes()
        ],
        bump = position.bump,
        has_one = owner
    )]
    pub position: Account<'info, Position>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        init_if_needed,
        payer = owner,
        associated_token::mint = mint,
        associated_token::authority = owner,
        associated_token::token_program = token_program
    )]
    pub owner_ata: InterfaceAccount<'info, TokenAccount>,
    #[account(mut)]
    pub stake_vault: InterfaceAccount<'info, TokenAccount>,
    #[account(mut)]
    pub reward_vault: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Config {
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub stake_vault: Pubkey,
    pub reward_vault: Pubkey,
    pub total_staked: u64,
    pub reward_bps: [u16; TERM_COUNT],
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct UserState {
    pub owner: Pubkey,
    pub next_position_id: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Position {
    pub owner: Pubkey,
    pub id: u64,
    pub amount: u64,
    pub reward_basis: u64,
    pub lock_seconds: i64,
    pub started_at: i64,
    pub unlock_at: i64,
    pub reward_until: i64,
    pub rate_bps: u16,
    pub reward_paid: u64,
    pub principal_returned: bool,
    pub bump: u8,
}

#[error_code]
pub enum StakeError {
    #[msg("Amount must be greater than zero")]
    ZeroAmount,
    #[msg("Unknown lock term")]
    BadTerm,
    #[msg("Reward rate is too high")]
    RateTooHigh,
    #[msg("Stake is still locked")]
    StillLocked,
    #[msg("Principal already returned")]
    AlreadyUnstaked,
    #[msg("Math overflow")]
    MathOverflow,
}
