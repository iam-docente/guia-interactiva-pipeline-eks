import React from "react";
import { CheckCircle2, ChevronRight, BookOpen, HardDrive, Shield, FileCode, Play, Award } from "lucide-react";
import { LearningStep } from "../types";

interface SidebarProps {
  steps: LearningStep[];
  currentStepId: string;
  onStepSelect: (id: string) => void;
  completedSteps: string[];
}

export default function Sidebar({ steps, currentStepId, onStepSelect, completedSteps }: SidebarProps) {
  
  // Icon selector helper
  const getStepIcon = (id: string, sizeClass = "h-4 w-4") => {
    switch (id) {
      case "module1":
        return <HardDrive className={sizeClass} />;
      case "module2":
        return <Shield className={sizeClass} />;
      case "module3":
        return <FileCode className={sizeClass} />;
      case "module4":
        return <Play className={sizeClass} />;
      case "module5":
        return <Award className={sizeClass} />;
      default:
        return <BookOpen className={sizeClass} />;
    }
  };

  return (
    <aside className="w-full lg:w-64 flex-shrink-0 bg-github-dark border-r border-github-border lg:h-[calc(100vh-56px)] overflow-y-auto p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-5">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">
            Ruta de Aprendizaje
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
            Sigue paso a paso la simulación del pipeline CI/CD en AWS Academy.
          </p>
        </div>

        {/* Step List */}
        <div className="space-y-2">
          {steps.map((st) => {
            const isActive = currentStepId === st.id;
            const isCompleted = completedSteps.includes(st.id);
            
            return (
              <button
                key={st.id}
                onClick={() => onStepSelect(st.id)}
                className={`w-full text-left p-2 rounded-md border transition-all flex items-center space-x-3 cursor-pointer ${
                  isActive
                    ? "bg-[#1f2937] border-blue-500/50 text-blue-400"
                    : isCompleted
                    ? "bg-transparent border-transparent hover:bg-github-hover text-gray-450 text-slate-300"
                    : "bg-transparent border-transparent text-gray-500 hover:bg-github-hover/50 opacity-60 hover:opacity-100"
                }`}
                id={`sidebar-step-${st.id}`}
              >
                {/* Number / Checked Icon spacer */}
                <span className="text-xs font-mono w-5 text-left shrink-0">
                  {isCompleted ? "✓" : `0${st.number}`}
                </span>

                <span className="text-sm truncate flex-1 font-medium">
                  {st.title}
                </span>

                {isActive && (
                  <span className="text-[9px] font-mono px-1.5 py-0.2 bg-yellow-500/15 text-yellow-500 rounded font-normal uppercase select-none">
                    ACTUAL
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress Card at Footer of Sidebar */}
      <div className="mt-6 p-4 bg-blue-900/10 border border-blue-500/20 rounded-lg">
        <p className="text-[11px] text-blue-350 font-semibold mb-1">Progreso General DevOps</p>
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="bg-blue-500 h-full transition-all duration-300" 
            style={{ width: `${Math.round((completedSteps.length / steps.length) * 100)}%` }}
          />
        </div>
        <p className="text-[9px] text-gray-500 mt-2">
          {completedSteps.length} / {steps.length} Módulos completados
        </p>
      </div>
    </aside>
  );
}
