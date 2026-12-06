import React, { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCPF, isValidCPF } from "@/lib/validators";
interface CPFInputProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  showValidation?: boolean;
}
export function CPFInput({ value = "", onChange, label, showValidation = true }: CPFInputProps) {
  const isValid = value.replace(/\D/g, "").length === 11 ? isValidCPF(value) : null;
  const uid = useId();

  return (
    <div className="space-y-2">
      {label && <Label htmlFor={uid}>{label}</Label>}
      <Input
        id={uid}
        value={value}
        onChange={(e) => onChange?.(formatCPF(e.target.value))}
        placeholder="000.000.000-00"
        className={
          showValidation && isValid !== null
            ? isValid
              ? "border-green-500"
              : "border-red-500"
            : ""
        }
      />
      {showValidation && isValid === false && <p className="text-xs text-red-500">CPF inválido</p>}
    </div>
  );
}
