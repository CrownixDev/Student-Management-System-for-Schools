"use client";

import { Button } from "@/components/shadcn/button";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/shadcn/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { ListFilterIcon } from "lucide-react";
import { userRoleSelectOptions } from "@/lib/select-options";
import { useQueryStates } from "nuqs";
import { userFilterParsers } from "@/features/user/user.cache";
import { Field, FieldGroup, FieldLabel } from "@/components/shadcn/field";

const userStatusSelectOptions = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const userRoleFilterOptions = [{ value: "all", label: "All" }, ...userRoleSelectOptions];

export default function UserFilterBtn() {
  const [{ role, status }, setParsers] = useQueryStates(userFilterParsers);

  const filterActive = role !== "all" || status !== "all";

  function resetFilters() {
    setParsers({ role: null, status: null });
  }

  const filterCount = () => {
    let count = 0;
    if (role !== "all") count++;
    if (status !== "all") count++;
    return count;
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant={filterActive ? "default" : "outline"} className="shrink-0">
            <ListFilterIcon />
            Filter{filterActive && <span className="font-mono">({filterCount()})</span>}
          </Button>
        }
      />
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Filter users</PopoverTitle>
        </PopoverHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>By role</FieldLabel>
            <Select items={userRoleFilterOptions} value={role} onValueChange={(value) => setParsers({ role: value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                {userRoleFilterOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>By Status</FieldLabel>
            <Select
              items={userStatusSelectOptions}
              value={status}
              onValueChange={(value) => setParsers({ status: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                {userStatusSelectOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        {filterActive && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Clear filter
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
