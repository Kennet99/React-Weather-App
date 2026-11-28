import type { Dispatch, SetStateAction } from "react";
// import React from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
//"@/components/ui/select";

export type LocationDropdownProps = {
  location: string;
  //   setLocation: (location: string) => void;
  setLocation: Dispatch<SetStateAction<string>>;
  isDisabled: boolean;
};

export default function LocationDropdown({
  location,
  setLocation,
  isDisabled,
}: LocationDropdownProps) {
  const Cities = [
    { label: "New York", value: "new_york" },
    { label: "Los Angeles", value: "los_angeles" },
    { label: "Chicago", value: "chicago" },
    { label: "Houston", value: "houston" },
    { label: "Phoenix", value: "phoenix" },
  ];

  return (
    <Select
      items={Cities}
      value={location}
      onValueChange={(value) => setLocation(value ?? "")}
      disabled={isDisabled}
    >
      <SelectTrigger className="w-45">
        <SelectValue placeholder="Select City" />
      </SelectTrigger>
      <SelectContent className="z-1001">
        {location === "Custom" && (
          <SelectItem value="Custom">Custom</SelectItem>
        )}
        <SelectGroup>
          {Cities.map((item) => (
            <SelectItem key={item.value} value={item.label}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
