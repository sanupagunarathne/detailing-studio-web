"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  appliesTo,
  defaultSelection,
  getServiceType,
  serviceTypes,
  type CarPart,
  type ServiceTypeId,
  type VehicleType,
} from "@/data/services";

type State = {
  vehicle: VehicleType;
  /** First entry is the main service, the rest are added services. */
  types: ServiceTypeId[];
  /** Chosen option ids for each service type. */
  chosen: Record<ServiceTypeId, string[]>;
};

type Ctx = State & {
  setVehicle: (v: VehicleType) => void;
  setMain: (t: ServiceTypeId) => void;
  addType: (t: ServiceTypeId) => void;
  removeType: (t: ServiceTypeId) => void;
  toggle: (t: ServiceTypeId, groupId: string, optionId: string) => void;
  /** Options that apply to the current vehicle, per active type. */
  effective: { type: ServiceTypeId; options: string[] }[];
  /** Car areas to highlight in the 3D view. */
  parts: CarPart[];
};

const SelectionContext = createContext<Ctx | null>(null);

const initialChosen = Object.fromEntries(serviceTypes.map((t) => [t.id, defaultSelection(t)])) as Record<
  ServiceTypeId,
  string[]
>;

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ vehicle: "car", types: ["service"], chosen: initialChosen });

  const setVehicle = useCallback((vehicle: VehicleType) => {
    setState((s) => {
      let types = s.types.filter((t) => appliesTo(getServiceType(t), vehicle));
      if (types.length === 0) types = ["service"];
      return { ...s, vehicle, types };
    });
  }, []);

  const setMain = useCallback((t: ServiceTypeId) => {
    // The main type replaces the previous main one; added types stay
    setState((s) => ({ ...s, types: [t, ...s.types.slice(1).filter((x) => x !== t)] }));
  }, []);

  const addType = useCallback((t: ServiceTypeId) => {
    setState((s) => (s.types.includes(t) ? s : { ...s, types: [...s.types, t] }));
  }, []);

  const removeType = useCallback((t: ServiceTypeId) => {
    setState((s) => {
      const types = s.types.filter((x) => x !== t);
      return { ...s, types: types.length ? types : ["service"] };
    });
  }, []);

  const toggle = useCallback((t: ServiceTypeId, groupId: string, optionId: string) => {
    setState((s) => {
      const group = getServiceType(t).groups.find((g) => g.id === groupId);
      if (!group) return s;
      const current = s.chosen[t];
      let next: string[];
      if (group.kind === "single") {
        const groupIds = group.options.map((o) => o.id);
        next = [...current.filter((id) => !groupIds.includes(id)), optionId];
      } else {
        next = current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId];
      }
      return { ...s, chosen: { ...s.chosen, [t]: next } };
    });
  }, []);

  const value = useMemo<Ctx>(() => {
    const effective = state.types.map((t) => {
      const type = getServiceType(t);
      const allowed = type.groups.flatMap((g) => g.options).filter((o) => appliesTo(o, state.vehicle));
      return { type: t, options: allowed.filter((o) => state.chosen[t].includes(o.id)).map((o) => o.id) };
    });
    const parts = new Set<CarPart>();
    for (const e of effective) {
      const opts = getServiceType(e.type).groups.flatMap((g) => g.options);
      for (const id of e.options) opts.find((o) => o.id === id)?.parts.forEach((p) => parts.add(p));
    }
    return { ...state, setVehicle, setMain, addType, removeType, toggle, effective, parts: [...parts] };
  }, [state, setVehicle, setMain, addType, removeType, toggle]);

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection(): Ctx {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection must be used inside SelectionProvider");
  return ctx;
}
