import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stake",
  description:
    "Stake $BASISSOL into the Basis staking program. Tokens stay in the program vault and principal returns on unstake.",
};

export default function StakeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
