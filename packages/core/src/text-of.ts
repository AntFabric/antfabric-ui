import { Children, isValidElement, type ReactNode } from "react";

/** The words in a component's children (strings and numbers, in order, joined with a space): what names a chip or titles a tag. An icon or any element with no words adds none. */
export function textOf(children: ReactNode): string {
  const words: string[] = [];
  const walk = (node: ReactNode) => {
    Children.forEach(node, (child) => {
      if (typeof child === "string" || typeof child === "number") words.push(String(child));
      else if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) walk(child.props.children);
    });
  };
  walk(children);
  return words.join(" ").trim();
}
