import type { CreateOptionGroupInput } from "@/types/admin.types";

export const validateOptionGroupInput = (
  input: CreateOptionGroupInput,
): string | null => {
  const {
    name,
    selectionType,
    isRequired = false,
    minSelection = 0,
    maxSelection = 1,
  } = input;

  if (!name.trim()) {
    return "Group name is required.";
  }

  if (!Number.isInteger(minSelection) || minSelection < 0) {
    return "Minimum selection must be a non-negative integer.";
  }

  if (!Number.isInteger(maxSelection) || maxSelection < 1) {
    return "Maximum selection must be a positive integer.";
  }

  if (minSelection > maxSelection) {
    return "Minimum selection cannot exceed maximum selection.";
  }

  if (selectionType === "SINGLE" && maxSelection !== 1) {
    return "Single selection groups must have a maximum selection of 1.";
  }

  if (isRequired && minSelection < 1) {
    return "Required groups must have at least one selection.";
  }

  if (!isRequired && minSelection !== 0) {
    return "Optional groups must have a minimum selection of 0.";
  }

  return null;
};