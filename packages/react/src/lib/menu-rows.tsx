import { menuItemKey, type MenuItem } from "@antfabric/ui-core";
import { Icon } from "./icon";
import { Kbd } from "../components/display/kbd";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuItemDescription,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "../components/overlays/dropdown-menu";

/** The rows of a menu from data: a separator, a heading, a row (its icon, words, second line and shortcut), a toggle (`checked`) or a sub-menu. */
export function MenuRows({ items, onSelect }: { items: MenuItem[]; onSelect: (item: MenuItem) => void }) {
  return (
    <>
      {items.map((item, i) => {
        const key = menuItemKey(item) || `row-${i}`;
        if (item.type === "separator") return <DropdownMenuSeparator key={key} />;
        if (item.type === "label") return <DropdownMenuLabel key={key}>{item.label}</DropdownMenuLabel>;
        const words = (
          <>
            {item.icon ? <Icon name={item.icon} /> : null}
            {item.label}
            {item.sublabel ? <DropdownMenuItemDescription>{item.sublabel}</DropdownMenuItemDescription> : null}
            {item.shortcut ? (
              <DropdownMenuShortcut>
                <Kbd keys={item.shortcut} variant="bare" />
              </DropdownMenuShortcut>
            ) : item.count !== undefined ? (
              <DropdownMenuShortcut>{item.count}</DropdownMenuShortcut>
            ) : null}
          </>
        );
        if (item.submenu)
          return (
            <DropdownMenuSub key={key}>
              <DropdownMenuSubTrigger disabled={item.disabled}>{words}</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <MenuRows items={item.submenu} onSelect={onSelect} />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        if (item.checked !== undefined)
          return (
            <DropdownMenuCheckboxItem key={key} checked={item.checked} disabled={item.disabled} onSelect={() => onSelect(item)}>
              {words}
            </DropdownMenuCheckboxItem>
          );
        return (
          <DropdownMenuItem key={key} variant={item.tone === "danger" ? "destructive" : "default"} disabled={item.disabled} onSelect={() => onSelect(item)}>
            {words}
          </DropdownMenuItem>
        );
      })}
    </>
  );
}

