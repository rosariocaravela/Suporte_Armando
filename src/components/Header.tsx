import Navbar2 from "@/components/ui/navbar2";

export function Header({
  active,
  menu,
  setMenu,
}: {
  active: string;
  menu: boolean;
  setMenu: (open: boolean) => void;
}) {
  return <Navbar2 active={active} menu={menu} setMenu={setMenu} />;
}
