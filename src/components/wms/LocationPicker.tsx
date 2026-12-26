import React, { useId, useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronsUpDown, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface Location {
  id: string;
  code: string;
  zone: string;
  aisle: string;
  level: number;
  status: "available" | "occupied" | "reserved" | "blocked";
}
interface LocationPickerProps {
  locations: Location[];
  value?: string;
  onChange?: (locationId: string) => void;
  placeholder?: string;
  disabled?: boolean;
  filterStatus?: Location["status"][];
  /** Nome acessível do campo; sem ele o leitor de tela anuncia só a seleção atual. */
  ariaLabel: string;
}

const VARIANTE_STATUS: Record<
  Location["status"],
  "default" | "secondary" | "outline" | "destructive"
> = {
  available: "default",
  occupied: "secondary",
  reserved: "outline",
  blocked: "destructive",
};

export function LocationPicker({
  locations,
  value,
  onChange,
  placeholder,
  disabled,
  filterStatus,
  ariaLabel,
}: LocationPickerProps) {
  const { t } = useTranslation();
  const listaId = useId();
  const [open, setOpen] = useState(false);
  const filteredLocations = filterStatus
    ? locations.filter((l) => filterStatus.includes(l.status))
    : locations;
  const selectedLocation = locations.find((l) => l.id === value);
  const groupedLocations = filteredLocations.reduce(
    (acc, loc) => {
      acc[loc.zone] = acc[loc.zone] || [];
      acc[loc.zone].push(loc);
      return acc;
    },
    {} as Record<string, Location[]>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={open ? listaId : undefined}
          disabled={disabled}
          className="w-full justify-between"
        >
          {selectedLocation ? (
            <span className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="h-4 w-4" />
              <span>{selectedLocation.code}</span>
            </span>
          ) : (
            (placeholder ?? t("wms.location.placeholder"))
          )}
          <ChevronsUpDown aria-hidden="true" className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput placeholder={t("wms.location.search")} />
          <CommandList id={listaId}>
            <CommandEmpty>
              <span role="status">{t("wms.location.empty")}</span>
            </CommandEmpty>
            {Object.entries(groupedLocations).map(([zone, locs]) => (
              <CommandGroup key={zone} heading={t("wms.location.zone", { zone })}>
                {locs.map((loc) => (
                  <CommandItem
                    key={loc.id}
                    value={loc.code}
                    onSelect={() => {
                      onChange?.(loc.id);
                      setOpen(false);
                    }}
                  >
                    <Check
                      aria-hidden="true"
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === loc.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <span>{loc.code}</span>
                    {value === loc.id && (
                      <span className="sr-only">{t("common.selected")}</span>
                    )}
                    <Badge variant={VARIANTE_STATUS[loc.status]} className="ml-auto">
                      {t(`wms.location.status.${loc.status}`)}
                    </Badge>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
