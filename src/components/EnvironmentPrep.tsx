import React, { useState } from "react";
import { Folder, FolderPlus, FileCode, CheckCircle, Copy, Check, Info, RefreshCw, Terminal, CheckCircle2, ChevronRight } from "lucide-react";
import { GitCommand } from "../types";

interface EnvironmentPrepProps {
  onComplete: () => void;
  isCompleted: boolean;
}

export default function EnvironmentPrep({ onComplete, isCompleted }: EnvironmentPrepProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  // Interactive Simulated File Tree State
  const [createdFiles, setCreatedFiles] = useState<Record<string, boolean>>({
    "tienda-perritos-eks": true,
    "tienda-perritos-eks/frontend": false,
    "tienda-perritos-eks/frontend/Dockerfile": false,
    "tienda-perritos-eks/frontend/package.json": false,
    "tienda-perritos-eks/backend": false,
    "tienda-perritos-eks/backend/Dockerfile": false,
    "tienda-perritos-eks/db": false,
    "tienda-perritos-eks/db/init.sql": false,
    "tienda-perritos-eks/k8s": false,
    "tienda-perritos-eks/k8s/namespace.yml": false,
    "tienda-perritos-eks/k8s/deployment.yml": false,
    "tienda-perritos-eks/k8s/service.yml": false,
    "tienda-perritos-eks/.github": false,
    "tienda-perritos-eks/.github/workflows": false,
    "tienda-perritos-eks/.github/workflows/deploy-eks.yml": false,
  });

  const [activeTab, setActiveTab] = useState<"tutorial" | "tree">("tutorial");

  const gitCommands: GitCommand[] = [
    {
      cmd: "mkdir tienda-perritos-eks && cd tienda-perritos-eks",
      description: "Crea el directorio principal para el proyecto de la tienda de perritos y entra en él.",
      simulatedOutput: ""
    },
    {
      cmd: "git init",
      description: "Inicializa un repositorio Git local para el control de versiones.",
      simulatedOutput: "Initialized empty Git repository in /Users/alumno/dev/tienda-perritos-eks/.git/"
    },
    {
      cmd: "mkdir -p frontend backend db k8s .github/workflows",
      description: "Crea las carpetas del microservicio frontend, backend, base de datos Sql, manifiestos kubernetes y flujo de Git Actions.",
      simulatedOutput: ""
    },
    {
      cmd: "git add . && git commit -m 'Inicializar estructura de carpetas de la tienda'",
      description: "Agrega todos los archivos al área de preparación y realiza el primer commit local.",
      simulatedOutput: "[main (root-commit) b33a110] Inicializar estructura de carpetas de la tienda\n 11 files changed, 254 insertions(+)\n create mode 100644 k8s/namespace.yml\n create mode 100644 .github/workflows/deploy-eks.yml..."
    },
    {
      cmd: "git remote add origin https://github.com/MI-USUARIO/tienda-perritos-eks.git",
      description: "Enlaza tu repositorio local con tu nuevo repositorio privado creado en GitHub.",
      simulatedOutput: ""
    },
    {
      cmd: "git branch -M main && git push -u origin main",
      description: "Renombra la rama por defecto a main y sube tus archivos locales a GitHub por primera vez.",
      simulatedOutput: "Enumerating objects: 15, done.\nCounting objects: 100% (15/15), done.\nDelta compression using up to 8 threads\nCompressing objects: 100% (12/12), done.\nWriting objects: 100% (15/15), 1.25 KiB | 1.25 KiB/s, done.\nTo https://github.com/MI-USUARIO/tienda-perritos-eks.git\n * [new branch]      main -> main\nBranch 'main' set up to track remote branch 'main' from 'origin'."
    }
  ];

  const handleCopy = (cmd: string, index: number) => {
    navigator.clipboard.writeText(cmd);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1800);
  };

  const handleToggleFile = (pathstring: string) => {
    setCreatedFiles(prev => {
      const next = { ...prev, [pathstring]: !prev[pathstring] };
      // Cascade toggling: if parent is turned off, child must be too. If child is turned on, parent must exist.
      if (!next[pathstring]) {
        // Turning off: turn off all children
        Object.keys(next).forEach(k => {
          if (k.startsWith(pathstring + "/")) next[k] = false;
        });
      } else {
        // Turning on: ensure parent folders exist
        const parts = pathstring.split("/");
        let currentBuild = "";
        for (let i = 0; i < parts.length - 1; i++) {
          currentBuild = currentBuild ? `${currentBuild}/${parts[i]}` : parts[i];
          next[currentBuild] = true;
        }
      }
      return next;
    });
  };

  const handleAutoConstruct = () => {
    const allTrue = { ...createdFiles };
    Object.keys(allTrue).forEach(k => {
      allTrue[k] = true;
    });
    setCreatedFiles(allTrue);
  };

  const handleResetTree = () => {
    const reset = { ...createdFiles };
    Object.keys(reset).forEach(k => {
      if (k !== "tienda-perritos-eks") reset[k] = false;
    });
    setCreatedFiles(reset);
  };

  // Count verified
  const totalPrereqs = Object.keys(createdFiles).length;
  const createdCount = Object.values(createdFiles).filter(Boolean).length;
  const completionPercentage = Math.round((createdCount / totalPrereqs) * 100);

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-cyan-900/40 to-slate-900 border border-cyan-800/25 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">MÓDULO 1</span>
          <h2 className="text-xl font-bold font-display text-white mt-1">Preparación del Entorno Dev</h2>
          <p className="text-xs text-slate-450 mt-1">
            Crea tu repositorio y asegúrate de que cuenta con la estructura oficial del proyecto para la tienda de perritos.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab("tutorial")} 
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold ${
              activeTab === "tutorial" 
                ? "bg-cyan-500/10 border border-cyan-400/40 text-cyan-300" 
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Terminal Git
          </button>
          <button 
            onClick={() => setActiveTab("tree")} 
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold flex items-center gap-1.5 ${
              activeTab === "tree" 
                ? "bg-amber-400/10 border border-amber-400/40 text-amber-300" 
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Validador de Estructura 
            <span className="bg-slate-900 text-slate-300 px-1.5 py-0.2 rounded-full text-[10px]">{createdCount}/{totalPrereqs}</span>
          </button>
        </div>
      </div>

      {activeTab === "tutorial" ? (
        <div className="space-y-4">
          <div className="bg-slate-900/50 p-4 border border-slate-800 rounded-lg flex items-start gap-3">
            <Info className="h-5 w-5 text-cyan-450 text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-slate-300">
              <span className="font-bold text-white text-sm block mb-1">📋 Instrucciones DUOC-UC</span>
              Para iniciar, debes crear un repositorio en GitHub con el nombre <code className="text-amber-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 font-mono text-xs">tienda-perritos-eks</code> en modo **Privado**. El repositorio servirá como base para el pipeline de GitHub Actions que construirás más adelante.
            </div>
          </div>

          <div className="space-y-4">
            {gitCommands.map((item, idx) => (
              <div key={idx} className="bg-slate-900/30 border border-slate-850 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-800 text-amber-400 text-[10px] font-mono px-2 py-0.5 rounded-md border border-slate-700">
                      Paso 1.{idx + 1}
                    </span>
                    <span className="text-xs text-slate-300 font-medium">{item.description}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(item.cmd, idx)}
                    className="p-1 px-2.5 rounded-md bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-[11px] font-mono flex items-center gap-1 transition"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                
                {/* Simulated CLI Terminal Box */}
                <div className="bg-slate-950 rounded-lg p-3 border border-slate-800 font-mono text-[11px] text-slate-400">
                  <div className="flex items-center gap-2 text-slate-650 opacity-40 mb-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>sh • terminal local</span>
                  </div>
                  <div className="text-slate-200 select-all">$ {item.cmd}</div>
                  {item.simulatedOutput && (
                    <div className="text-slate-500 mt-1 whitespace-pre-wrap">{item.simulatedOutput}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-3">
            <button
              onClick={() => setActiveTab("tree")}
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-4 py-2 rounded-lg text-xs font-mono transition shadow-lg shadow-amber-400/10 flex items-center gap-1.5"
            >
              Comprobar Estructura de Proyecto <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-900/60 p-4 border border-slate-800 rounded-lg flex flex-col md:flex-row md:items-center md:justify-between justify-start gap-4">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Validador del Árbol de Directorios
              </h3>
              <p className="text-xs text-slate-400">
                Haz clic en cada carpeta o archivo para simular su creación en tu entorno local. ¡Todo debe estar en verde!
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleAutoConstruct} 
                className="bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-md text-xs font-mono flex items-center gap-1.5 transition"
              >
                <FolderPlus className="h-3.5 w-3.5 text-amber-400" />
                Autocompletar Todo
              </button>
              <button 
                onClick={handleResetTree} 
                className="bg-slate-850 hover:bg-slate-800 text-slate-450 border border-slate-750 text-slate-400 px-2.5 py-1.5 rounded-md text-xs transition"
                title="Limpiar"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive tree validation visualization */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-950 rounded-xl p-5 border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
                Estructura de Carpetas tienda-perritos-eks/
              </span>
              
              <div className="space-y-1.5 font-mono text-xs mt-3 select-none">
                {/* tienda-perritos-eks */}
                <div 
                  className={`flex items-center gap-2 pl-1 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                    createdFiles["tienda-perritos-eks"] ? "text-emerald-400" : "text-slate-500"
                  }`}
                  onClick={() => handleToggleFile("tienda-perritos-eks")}
                >
                  <Folder className="h-4 w-4 fill-current shrink-0" />
                  <span className="font-semibold">tienda-perritos-eks /</span>
                  <span className="text-[9px] bg-slate-800 text-slate-500 px-1 py-0.1 ml-auto rounded">Raíz</span>
                </div>

                {/* Subdirectories & Files */}
                <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1.5">
                  
                  {/* frontend */}
                  <div className="space-y-1.5">
                    <div 
                      className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                        createdFiles["tienda-perritos-eks/frontend"] ? "text-emerald-400" : "text-slate-500"
                      }`}
                      onClick={() => handleToggleFile("tienda-perritos-eks/frontend")}
                    >
                      <Folder className="h-4 w-4 fill-current shrink-0" />
                      <span>frontend /</span>
                      <span className="text-[9px] bg-slate-850 text-slate-500 px-1 py-0.1 ml-auto rounded">React Node</span>
                    </div>
                    {createdFiles["tienda-perritos-eks/frontend"] && (
                      <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1">
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/frontend/Dockerfile"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/frontend/Dockerfile")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>Dockerfile</span>
                        </div>
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/frontend/package.json"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/frontend/package.json")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>package.json</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* backend */}
                  <div className="space-y-1.5">
                    <div 
                      className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                        createdFiles["tienda-perritos-eks/backend"] ? "text-emerald-400" : "text-slate-500"
                      }`}
                      onClick={() => handleToggleFile("tienda-perritos-eks/backend")}
                    >
                      <Folder className="h-4 w-4 fill-current shrink-0" />
                      <span>backend /</span>
                      <span className="text-[9px] bg-slate-850 text-slate-500 px-1 py-0.5 ml-auto rounded">API Python/Express</span>
                    </div>
                    {createdFiles["tienda-perritos-eks/backend"] && (
                      <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1">
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/backend/Dockerfile"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/backend/Dockerfile")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>Dockerfile</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* db */}
                  <div className="space-y-1.5">
                    <div 
                      className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                        createdFiles["tienda-perritos-eks/db"] ? "text-emerald-400" : "text-slate-500"
                      }`}
                      onClick={() => handleToggleFile("tienda-perritos-eks/db")}
                    >
                      <Folder className="h-4 w-4 fill-current shrink-0" />
                      <span>db /</span>
                    </div>
                    {createdFiles["tienda-perritos-eks/db"] && (
                      <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1">
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/db/init.sql"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/db/init.sql")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>init.sql</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* k8s */}
                  <div className="space-y-1.5">
                    <div 
                      className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                        createdFiles["tienda-perritos-eks/k8s"] ? "text-emerald-400" : "text-slate-500"
                      }`}
                      onClick={() => handleToggleFile("tienda-perritos-eks/k8s")}
                    >
                      <Folder className="h-4 w-4 fill-current shrink-0" />
                      <span>k8s /</span>
                      <span className="text-[9px] bg-slate-850 text-slate-500 px-1 py-0.5 ml-auto rounded">Kubernetes YAMLs</span>
                    </div>
                    {createdFiles["tienda-perritos-eks/k8s"] && (
                      <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1">
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/k8s/namespace.yml"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/k8s/namespace.yml")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>namespace.yml</span>
                        </div>
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/k8s/deployment.yml"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/k8s/deployment.yml")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>deployment.yml</span>
                        </div>
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/k8s/service.yml"] ? "text-emerald-400" : "text-slate-650"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/k8s/service.yml")}
                        >
                          <FileCode className="h-3.5 w-3.5 shrink-0" />
                          <span>service.yml</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* github actions workflow */}
                  <div className="space-y-1.5">
                    <div 
                      className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                        createdFiles["tienda-perritos-eks/.github"] ? "text-emerald-400" : "text-slate-500"
                      }`}
                      onClick={() => handleToggleFile("tienda-perritos-eks/.github")}
                    >
                      <Folder className="h-4 w-4 fill-current shrink-0" />
                      <span>.github /</span>
                    </div>
                    {createdFiles["tienda-perritos-eks/.github"] && (
                      <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1.5">
                        <div 
                          className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                            createdFiles["tienda-perritos-eks/.github/workflows"] ? "text-emerald-400" : "text-slate-500"
                          }`}
                          onClick={() => handleToggleFile("tienda-perritos-eks/.github/workflows")}
                        >
                          <Folder className="h-4 w-4 fill-current shrink-0" />
                          <span>workflows /</span>
                        </div>
                        {createdFiles["tienda-perritos-eks/.github/workflows"] && (
                          <div className="border-l border-slate-800 ml-3.5 pl-3.5 space-y-1">
                            <div 
                              className={`flex items-center gap-2 p-1 rounded transition hover:bg-slate-900 cursor-pointer ${
                                createdFiles["tienda-perritos-eks/.github/workflows/deploy-eks.yml"] ? "text-emerald-400" : "text-slate-650"
                              }`}
                              onClick={() => handleToggleFile("tienda-perritos-eks/.github/workflows/deploy-eks.yml")}
                            >
                              <FileCode className="h-3.5 w-3.5 shrink-0" />
                              <span className="font-semibold text-amber-300">deploy-eks.yml</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>

            {/* Validation feedback block */}
            <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-slate-800 pb-2">
                  Estado de la Estructura Dev
                </h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Archivos oficiales validados:</span>
                    <span className="text-amber-400 font-bold">{createdCount} / {totalPrereqs}</span>
                  </div>
                  
                  {/* Progress bar metrics */}
                  <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700">
                    <div 
                      className={`h-full transition-all duration-300 ${completionPercentage === 100 ? "bg-emerald-500" : "bg-amber-400"}`}
                      style={{ width: `${completionPercentage}%` }}
                    />
                  </div>
                </div>

                {completionPercentage < 100 ? (
                  <div className="p-3 bg-amber-400/5 rounded-lg border border-amber-400/20 text-xs text-amber-200 mt-2">
                    <p className="font-semibold text-amber-300 mb-1">🔍 Revisión pendiente:</p>
                    Aún te faltan algunos archivos requeridos por la pauta de DUOC-UC. Asegúrate de crear el archivo <code className="text-amber-300 bg-slate-950 px-1 py-0.2 rounded">deploy-eks.yml</code> dentro del workflow y las carpetas para Kubernetes (<code className="text-amber-300 bg-slate-950 px-1 py-0.2 rounded">k8s/</code>).
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/30 text-xs text-emerald-300 mt-2 space-y-1">
                    <p className="font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" /> ¡Estructura 100% Correcta!
                    </p>
                    <p className="leading-relaxed">
                      Excelente, la disposición de tus microservicios y directorios cumple perfectamente con el estándar de evaluación. Estás listo para avanzar a los secretos.
                    </p>
                  </div>
                )}

                {/* Pedagoigcal concept box */}
                <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-850 mt-4">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wide font-bold">¿Qué está pasando aquí?</span>
                  <p className="text-xs text-slate-300 mt-1 leading-snug">
                    <strong className="text-cyan-400 font-semibold font-sans">Estructura Modular:</strong> Al separar la tienda en microservicios (<code className="text-xs font-mono">frontend</code>, <code className="text-xs font-mono">backend</code>, <code className="text-xs font-mono">db</code>) permitimos compilar y dockerizar cada elemento de forma independiente. Esto promueve la <span className="font-semibold text-white">arquitectura desacoplada</span> y simplifica el escalamiento horizontal en Kubernetes.
                  </p>
                </div>
              </div>

              {/* Step Accomplishment trigger */}
              <button
                onClick={onComplete}
                disabled={completionPercentage < 100}
                className={`w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider font-mono transition mt-6 ${
                  isCompleted 
                    ? "bg-slate-800 border border-slate-700 text-emerald-400 cursor-default" 
                    : completionPercentage < 100 
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850" 
                    : "bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md shadow-emerald-500/10"
                }`}
              >
                {isCompleted ? "✓ Módulo listo!" : "Marcar Módulo como Completado"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
