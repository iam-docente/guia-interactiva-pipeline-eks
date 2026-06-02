import React from "react";
import { GraduationCap, ShieldAlert, BookOpen, RotateCcw } from "lucide-react";

interface HeaderProps {
  progressPercentage: number;
  onReset: () => void;
}

export default function Header({ progressPercentage, onReset }: HeaderProps) {
  return (
    <header className="h-14 border-b border-github-border bg-github-card flex items-center justify-between px-6 shrink-0 sticky top-0 z-40">
      {/* Left section: DUOC Brand & Course Tag */}
      <div className="flex items-center space-x-4">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white shadow-sm shadow-blue-500/10 shrink-0">
          D
        </div>
        <div>
          <h1 className="text-sm font-semibold text-github-bright flex items-center gap-2">
            ISY1101: Introducción a Herramientas DevOps
            <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/30 px-1.5 py-0.2 rounded font-mono font-normal">
              DUOC-UC
            </span>
          </h1>
          <p className="text-[10px] text-gray-400">
            Actividad 3.4: CI/CD Pipeline con GitHub Actions y EKS (Examen Transversal)
          </p>
        </div>
      </div>

      {/* Right section: AWS status and reset/progress actions */}
      <div className="flex items-center space-x-4">
        {/* Session Badge */}
        <div className="hidden md:flex items-center bg-orange-950/30 border border-orange-500/50 px-3 py-1 rounded-full">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse mr-2"></div>
          <span className="text-[10px] font-mono text-orange-400 uppercase tracking-wide">
            AWS ACADEMY: SESSION ACTIVE
          </span>
        </div>

        {/* Small Divider */}
        <div className="h-6 w-px bg-github-border hidden md:block" />

        {/* Compact Progress */}
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider hidden sm:inline">
            Progreso:
          </span>
          <div className="w-24 bg-github-dark rounded-full h-1.5 overflow-hidden border border-github-border hidden sm:block">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
            {progressPercentage}%
          </span>
        </div>

        {/* Clean Reset Button */}
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-github-border bg-github-dark hover:bg-github-hover text-github-text hover:text-github-bright text-[11px] font-mono transition-all"
          title="Reiniciar progreso de la guía"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">Reiniciar</span>
        </button>
      </div>
    </header>
  );
}
