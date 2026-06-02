import React, { useState, useEffect } from "react";
import { LearningStep } from "./types";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import EnvironmentPrep from "./components/EnvironmentPrep";
import SecurityConfig from "./components/SecurityConfig";
import WorkflowVisualizer from "./components/WorkflowVisualizer";
import PipelineSimulator from "./components/PipelineSimulator";
import EvidenceChecklist from "./components/EvidenceChecklist";
import DevOpsMentor from "./components/DevOpsMentor";
import { BookOpen, HelpCircle, Sparkles, AlertCircle, MessageSquare } from "lucide-react";

export default function App() {
  const steps: LearningStep[] = [
    {
      id: "module1",
      number: 1,
      title: "Preparación del Entorno",
      shortDescription: "Crear repositorio Git y validar directorios oficiales del proyecto."
    },
    {
      id: "module2",
      number: 2,
      title: "Configuración de Seguridad",
      shortDescription: "Secrets de GitHub y tokens renovables temporales de AWS Academy."
    },
    {
      id: "module3",
      number: 3,
      title: "El Workflow YAML",
      shortDescription: "Análisis técnico de deploy-eks.yml y contenedorización en Docker."
    },
    {
      id: "module4",
      number: 4,
      title: "Ejecución y Trazabilidad",
      shortDescription: "Correr el pipeline simulado y verificar pods activos en EKS."
    },
    {
      id: "module5",
      number: 5,
      title: "Evidencias y Entrega",
      shortDescription: "Checklist de capturas de pantalla para la presentación PPT final."
    }
  ];

  // Load progress from localStorage if available
  const [currentStepId, setCurrentStepId] = useState<string>(() => {
    return localStorage.getItem("duoc_devops_current_step") || "module1";
  });
  
  const [completedSteps, setCompletedSteps] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("duoc_devops_completed_steps");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [showMobileChat, setShowMobileChat] = useState(false);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem("duoc_devops_current_step", currentStepId);
  }, [currentStepId]);

  useEffect(() => {
    localStorage.setItem("duoc_devops_completed_steps", JSON.stringify(completedSteps));
  }, [completedSteps]);

  const handleStepComplete = (id: string) => {
    if (!completedSteps.includes(id)) {
      setCompletedSteps(prev => [...prev, id]);
    }
  };

  const handleResetProgress = () => {
    if (window.confirm("¿Estás seguro/a que deseas reiniciar tu progreso en esta guía?")) {
      setCompletedSteps([]);
      setCurrentStepId("module1");
      localStorage.removeItem("duoc_devops_current_step");
      localStorage.removeItem("duoc_devops_completed_steps");
    }
  };

  const progressPercentage = Math.round((completedSteps.length / steps.length) * 100);

  // Active module content picker
  const renderActiveModule = () => {
    switch (currentStepId) {
      case "module1":
        return (
          <EnvironmentPrep
            isCompleted={completedSteps.includes("module1")}
            onComplete={() => handleStepComplete("module1")}
          />
        );
      case "module2":
        return (
          <SecurityConfig
            isCompleted={completedSteps.includes("module2")}
            onComplete={() => handleStepComplete("module2")}
          />
        );
      case "module3":
        return (
          <WorkflowVisualizer
            isCompleted={completedSteps.includes("module3")}
            onComplete={() => handleStepComplete("module3")}
          />
        );
      case "module4":
        return (
          <PipelineSimulator
            isCompleted={completedSteps.includes("module4")}
            onComplete={() => handleStepComplete("module4")}
          />
        );
      case "module5":
        return (
          <EvidenceChecklist
            isCompleted={completedSteps.includes("module5")}
            onComplete={() => handleStepComplete("module5")}
            completedStepsCount={completedSteps.length}
          />
        );
      default:
        return (
          <div className="p-8 text-center text-slate-500 font-mono">
            Selecciona un módulo de aprendizaje a la izquierda para comenzar el laboratorio.
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-github-dark text-github-text font-sans antialiased">
      
      {/* Top Banner Header with course parameters */}
      <Header progressPercentage={progressPercentage} onReset={handleResetProgress} />

      {/* Main body: Sidebar, Active Core, DevOps Chat Companion */}
      <div className="flex-1 flex flex-col lg:flex-row w-full mx-auto overflow-hidden">
        
        {/* Left Sidebar track */}
        <Sidebar
          steps={steps}
          currentStepId={currentStepId}
          onStepSelect={setCurrentStepId}
          completedSteps={completedSteps}
        />

        {/* Workspace panel and AI chat */}
        <main className="flex-1 p-4 md:p-6 grid grid-cols-1 xl:grid-cols-3 gap-6 overflow-y-auto">
          
          {/* Active Learning Module (2/3 size) */}
          <section className="xl:col-span-2 space-y-6">
            <div className="bg-github-card border border-github-border rounded-xl p-4 md:p-6 shadow-xl relative min-h-[500px]">
              
              {/* Progress Step Header detail inside active zone */}
              <div className="flex justify-between items-center pb-4 mb-6 border-b border-github-border">
                <span className="text-xs font-mono text-github-bright font-bold flex items-center gap-1.5 uppercase">
                  <BookOpen className="h-4 w-4 text-blue-400" />
                  Módulo de Trabajo en Curso
                </span>
                <span className="text-[10px] bg-github-hover text-gray-450 px-2 py-0.5 rounded font-mono select-none">
                  ISY1101_ACT_3.4
                </span>
              </div>

              {renderActiveModule()}

            </div>
          </section>

          {/* Right AI Professor Chat Panel (1/3 size) - Visible always on desktop */}
          <section className="hidden xl:block col-span-1 space-y-4">
            <div className="sticky top-4">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-xs font-mono text-gray-500 uppercase tracking-wider block">
                  Asistente Docente Virtual
                </span>
                <span className="text-xs text-blue-400 font-bold font-mono">DUOC-AI • Live</span>
              </div>
              <DevOpsMentor />
            </div>
          </section>

        </main>
      </div>

      {/* Mobile Chat Button widget & floating modal */}
      <div className="xl:hidden fixed bottom-12 right-6 z-50">
        <button
          onClick={() => setShowMobileChat(!showMobileChat)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          title="Abrir Profesor Virtual"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      </div>

      {showMobileChat && (
        <div className="xl:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="w-full max-w-lg bg-github-card rounded-xl border border-github-border overflow-hidden shadow-2xl relative">
            <button
              onClick={() => setShowMobileChat(false)}
              className="absolute right-4 top-3.5 text-gray-400 hover:text-white transition font-mono font-bold text-xs bg-github-hover px-2 py-1 rounded border border-github-border"
            >
              Cerrar X
            </button>
            <div className="pt-2">
              <DevOpsMentor />
            </div>
          </div>
        </div>
      )}

      {/* Footer / VS Code Blue Status Bar */}
      <footer className="h-8 bg-[#007acc] text-white flex items-center px-4 text-[11px] font-mono shrink-0 select-none justify-between">
        <div className="flex space-x-6 items-center">
          <div className="flex items-center">
            <span className="mr-2">⚙️</span>
            <span>duoc-eks-cluster: <span className="font-semibold text-emerald-350">ready</span></span>
          </div>
          <div className="flex items-center hidden md:flex">
            <span className="mr-2">🔗</span>
            <span>branch: main</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">⚠️</span>
            <span>0 errors</span>
          </div>
          <div className="hidden lg:flex items-center opacity-85 text-white/90">
            <span>© 2026 Escuela de Informática — DUOC-UC</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline">UTF-8</span>
          <span className="bg-blue-800/80 hover:bg-blue-800 px-3 h-8 flex items-center cursor-pointer transition">
            YAML 2.0
          </span>
        </div>
      </footer>

    </div>
  );
}
