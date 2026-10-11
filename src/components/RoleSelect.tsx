"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, UserCircle2, Check } from "lucide-react";

export const roles = [
  { group: "Startup", options: [
    { value: "STARTUP", label: "Startup Admin" }
  ]},
  { group: "Government", options: [
    { value: "DEPARTMENT_ADMIN", label: "Department Admin" },
    { value: "CHALLENGE_OWNER", label: "Challenge Owner (CO)" },
    { value: "PILOT_MANAGER", label: "Pilot Manager (PM)" },
    { value: "PROCUREMENT_OFFICER", label: "Procurement Officer (PO)" }
  ]}
];

export function RoleSelect({ onRoleSelect }: { onRoleSelect?: (role: string) => void } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = roles.flatMap(g => g.options).find(o => o.value === selected)?.label || "Select your role...";

  return (
    <div className="relative" ref={ref}>
      {/* Hidden native input to enable HTML5 required validation */}
      <input 
        type="text" 
        name="role" 
        value={selected} 
        required 
        onChange={() => {}}
        className="absolute opacity-0 w-full h-full top-0 left-0 -z-10 pointer-events-none" 
      />
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full pl-10 pr-10 py-2.5 border rounded-xl flex items-center justify-between cursor-pointer transition-all bg-white font-medium ${isOpen ? 'border-orange-500 ring-2 ring-orange-500' : 'border-slate-300'} ${selected ? 'text-slate-800' : 'text-slate-500'}`}
      >
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <UserCircle2 size={18} />
        </div>
        <span className="truncate">{selectedLabel}</span>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
          <ChevronDown size={18} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden py-1 max-h-[280px] overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
          {roles.map((group, gIdx) => (
            <div key={group.group}>
              {gIdx !== 0 && <div className="h-px bg-slate-100 w-full my-1" />}
              <div className="px-3.5 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {group.group}
              </div>
              {group.options.map((option) => (
                <div 
                  key={option.value}
                  onClick={() => {
                    setSelected(option.value);
                    setIsOpen(false);
                    if (onRoleSelect) onRoleSelect(option.value);
                  }}
                  className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between transition-colors mx-1 rounded-lg ${selected === option.value ? 'bg-orange-50 text-orange-700 font-bold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                >
                  <span className="truncate">{option.label}</span>
                  {selected === option.value && <Check size={16} className="text-orange-600 shrink-0 ml-2" />}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
