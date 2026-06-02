import { Car, History, Home, ReceiptText, Settings, Users, WalletCards } from "lucide-react";

export const primaryNavItems = [
  { href: "/", label: "홈", icon: Home },
  { href: "/expenses", label: "비용", icon: ReceiptText },
  { href: "/car-trips", label: "차량", icon: Car },
  { href: "/records", label: "기록", icon: History },
  { href: "/settlement", label: "정산", icon: WalletCards }
];

export const secondaryNavItems = [
  { href: "/members", label: "멤버", icon: Users },
  { href: "/settings", label: "설정", icon: Settings }
];
