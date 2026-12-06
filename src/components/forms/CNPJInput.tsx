import React, { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCNPJ, isValidCNPJ } from "@/lib/validators";
interface CNPJInputProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  showValidation?: boolean;
}
export function CNPJInput({ value = "", onChange, label, showValidation = true }: CNPJInputProps) {
  const isValid = value.replace(/\D/g, "").length === 14 ? isValidCNPJ(value) : null;
  const uid = useId();

  return (
    <div className="space-y-2">
      {label && <Label htmlFor={uid}>{label}</Label>}
      <Input
        id={uid}
        value={value}
        onChange={(e) => onChange?.(formatCNPJ(e.target.value))}
        placeholder="00.000.000/0000-00"
        className={
          showValidation && isValid !== null
            ? isValid
              ? "border-green-500"
              : "border-red-500"
            : ""
        }
      />
      {showValidation && isValid === false && <p className="text-xs text-red-500">CNPJ inválido</p>}
    </div>
  );
}
