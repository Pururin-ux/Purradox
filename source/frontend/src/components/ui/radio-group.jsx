import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"
import { Circle } from "lucide-react"

import { cn } from "@/lib/utils"

const arrowDirections = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function selectWithKey(event, loop) {
  const { key, currentTarget: group } = event;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const offset = arrowDirections[key];
  if (!offset && key !== "Enter") return;
  const current = event.target.closest('button[role="radio"]');
  if (!current || current.closest('[role="radiogroup"]') !== group) return;

  event.preventDefault();
  event.stopPropagation();
  if (!offset) {
    current.click();
    return;
  }

  // Select before keyup, even when Radix would defer the focus change.
  const radios = Array.from(group.querySelectorAll('button[role="radio"]:enabled'))
    .filter(radio => radio.closest('[role="radiogroup"]') === group);
  const horizontal = key === "ArrowLeft" || key === "ArrowRight";
  const nextIndex = radios.indexOf(current) + (horizontal && group.dir === "rtl" ? -offset : offset);
  const target = radios[loop ? (nextIndex + radios.length) % radios.length : nextIndex];
  if (target) {
    target.focus();
    target.click();
  }
}

const RadioGroup = React.forwardRef(({ className, loop = true, onKeyDownCapture, ...props }, ref) => (
  <RadioGroupPrimitive.Root className={cn("grid gap-2", className)} loop={loop} {...props} ref={ref}
    onKeyDownCapture={event => {
      onKeyDownCapture?.(event);
      selectWithKey(event, loop);
    }} />
))
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName

const RadioGroupItem = React.forwardRef(({ className, children, ...props }, ref) => {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        "focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        children == null && "aspect-square h-4 w-4 rounded-full border border-primary text-primary",
        className
      )}
      {...props}>
      {children ?? <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
        <Circle className="h-3.5 w-3.5 fill-primary" />
      </RadioGroupPrimitive.Indicator>}
    </RadioGroupPrimitive.Item>
  );
})
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName

export { RadioGroup, RadioGroupItem }
