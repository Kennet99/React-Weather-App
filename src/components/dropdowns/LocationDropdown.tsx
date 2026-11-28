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
    { label: "London", value: "london" },
    { label: "New York", value: "new_york" },
    { label: "Los Angeles", value: "los_angeles" },
    { label: "Paris", value: "paris" },
    { label: "Madrid", value: "madrid" },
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
        {location === "custom" && (
          <SelectItem value="custom">Custom</SelectItem>
        )}
        <SelectGroup>
          {Cities.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
