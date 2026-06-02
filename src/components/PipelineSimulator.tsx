import React, { useState, useEffect, useRef } from "react";
import { Play, RotateCcw, Box, CheckCircle, Database, GitBranch, Github, Server, Radio, ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";
import { PipelineStage } from "../types";

interface PipelineSimulatorProps {
  onComplete: () => void;
  isCompleted: boolean;
}

export default function PipelineSimulator({ onComplete, isCompleted }: PipelineSimulatorProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [hasRun, setHasRun] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  // States of pipeline
  const [stages, setStages] = useState<PipelineStage[]>([
    {
      id: "checkout",
      name: "Checkout GitHub Code",
      status: "idle",
      duration: "3s",
      logs: [
        "Initialize runner container (ubuntu-latest)...",
        "Checking out repository tienda-perritos-eks...",
        "Branch: main | Commit: b33a110a - 'Add EKS manifests'",
        "Successfully retrieved source contents from github workspace."
      ]
    },
    {
      id: "auth",
      name: "Configure AWS Credentials",
      status: "idle",
      duration: "4s",
      logs: [
        "Configuring AWS regional variables (us-east-1)...",
        "Verifying AWS Access Key ID secrets...",
        "Mapping AWS Session Token for temporality...",
        "AWS credentials configured successfully using Academy Learner Lab secrets."
      ]
    },
    {
      id: "ecr_login",
      name: "Docker Login to ECR Private",
      status: "idle",
      duration: "5s",
      logs: [
        "Fetching Amazon ECR login password...",
        "Executing: aws ecr get-login-password --region us-east-1",
        "Pipe login output into docker cli...",
        "WARNING: using temporary registry token.",
        "Login Succeeded (Docker daemon active)."
      ]
    },
    {
      id: "docker_build",
      name: "Docker Build & Push",
      status: "idle",
      duration: "12s",
      logs: [
        "Building react frontend application inside Docker daemon...",
        "Step 1/8 : FROM node:18-alpine AS build",
        "Step 2/8 : RUN npm install",
        "Step 3/8 : RUN npm run build  --> built static HTML structure in /app/dist",
        "Step 4/8 : FROM nginx:alpine",
        "Step 5/8 : EXPOSE 80",
        "Successfully built image: 211265256207.dkr.ecr.us-east-1.amazonaws.com/tienda-frontend:latest",
        "Pushing image to Amazon Elastic Container Registry...",
        "211265256207.dkr.ecr.us-east-1.amazonaws.com/tienda-frontend:latest Push Completed (121.5 MB)."
      ]
    },
    {
      id: "kube_deploy",
      name: "EKS Cluster Deploy (kubectl)",
      status: "idle",
      duration: "8s",
      logs: [
        "Obtaining cluster connection descriptors...",
        "Executing: aws eks update-kubeconfig --region us-east-1 --name tienda-perritos-eks",
        "Kubeconfig map output saved to /home/runner/.kube/config.",
        "Target endpoint: https://tienda-cluster-DUOC.us-east-1.eks.amazonaws.com",
        "Applying: kubectl apply -f k8s/namespace.yml",
        "namespace/tienda created.",
        "Applying: kubectl apply -f k8s/deployment.yml",
        "deployment.apps/frontend-deployment created.",
        "Applying: kubectl apply -f k8s/service.yml",
        "service/frontend-service created."
      ]
    }
  ]);

  const [terminalLog, setTerminalLog] = useState<string[]>([]);

  // Simulated animated pipeline logic
  const handleStartPipeline = () => {
    setIsRunning(true);
    setHasRun(true);
    setCurrentStepIndex(0);
    setTerminalLog(["[Pipeline Runner Booting] Iniciando máquina virtual Linux Ubuntu..."]);
    
    // Reset stages values
    setStages(prev => prev.map(s => ({ ...s, status: "idle" })));
  };

  useEffect(() => {
    if (!isRunning || currentStepIndex === -1) return;

    if (currentStepIndex < stages.length) {
      // Start this stage
      setStages(prev => {
        const next = [...prev];
        next[currentStepIndex].status = "running";
        return next;
      });

      setTerminalLog(prev => [
        ...prev,
        `\n>>> [ETAPA: ${stages[currentStepIndex].name.toUpperCase()}] ...`,
        ...stages[currentStepIndex].logs
      ]);

      // Delay stage progress based on mocked difficulty
      const delay = currentStepIndex === 3 ? 3500 : 1800;
      
      const timer = setTimeout(() => {
        // Complete current stage
        setStages(prev => {
          const next = [...prev];
          next[currentStepIndex].status = "success";
          return next;
        });
        
        setCurrentStepIndex(prev => prev + 1);
      }, delay);

      return () => clearTimeout(timer);
    } else {
      // Pipeline ended
      setIsRunning(false);
      setTerminalLog(prev => [
        ...prev,
        "\n✅ [PIPELINE COMPLETADO EXITOSAMENTE]",
        "Recursos Kubernetes aplicados correctamente. Consulta el estado de los Pods más abajo."
      ]);
    }
  }, [isRunning, currentStepIndex]);

  // Keep terminal scrolled to bottom during typing
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLog]);

  return (
    <div className="space-y-6">
      {/* Module Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-800/20 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">MÓDULO 4</span>
          <h2 className="text-xl font-bold font-display text-white mt-1">Ejecución y Trazabilidad de Recursos</h2>
          <p className="text-xs text-slate-450 mt-1">
            Simula la ejecución en vivo del pipeline para cargar las imágenes a Amazon ECR y lanzar tus Pods en Amazon EKS.
          </p>
        </div>
      </div>

      {/* Dynamic Flow Diagram (Illuminates depending on pipeline status) */}
      <div className="bg-slate-950 border border-slate-850 p-6 rounded-xl space-y-4">
        <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider block">
          Diagrama de Flujo del Pipeline CI/CD
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
          
          {/* Node 1: Local Code */}
          <div className={`p-4 rounded-xl border text-center relative transition-all duration-300 ${
            hasRun ? "bg-emerald-500/10 border-emerald-500/50 shadow-md shadow-emerald-500/5" : "bg-slate-900 border-slate-800"
          }`}>
            <div className="mx-auto w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-emerald-400 text-sm font-semibold mb-2">
              💻
            </div>
            <h4 className="text-xs font-bold text-white font-mono">Código Local</h4>
            <p className="text-[10px] text-slate-400 mt-1">Git Add & Commit</p>
            {hasRun && <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono">✓</span>}
          </div>

          {/* Node 2: GitHub Actions */}
          <div className={`p-4 rounded-xl border text-center relative transition-all duration-300 ${
            currentStepIndex >= 1 ? "bg-emerald-500/10 border-emerald-500/50 shadow-md shadow-emerald-500/5" : "bg-slate-900 border-slate-800"
          }`}>
            <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mb-2 ${
              currentStepIndex === 1 || currentStepIndex === 2 ? "bg-amber-450/20 text-amber-400 animate-pulse bg-amber-400/20" : currentStepIndex > 2 ? "bg-slate-800 text-emerald-400" : "bg-slate-805 text-slate-500 bg-slate-800"
            }`}>
              🐙
            </div>
            <h4 className="text-xs font-bold text-white font-mono">GitHub Actions</h4>
            <p className="text-[10px] text-slate-400 mt-1">Contenedorización & AWS</p>
            {currentStepIndex > 2 && <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono">✓</span>}
          </div>

          {/* Node 3: Amazon ECR */}
          <div className={`p-4 rounded-xl border text-center relative transition-all duration-300 ${
            currentStepIndex >= 4 ? "bg-emerald-500/10 border-emerald-500/50 shadow-md shadow-emerald-500/5" : "bg-slate-900 border-slate-800"
          }`}>
            <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mb-2 ${
              currentStepIndex === 3 ? "bg-cyan-500/20 text-cyan-400 animate-pulse" : currentStepIndex > 3 ? "bg-slate-800 text-emerald-400" : "bg-slate-805 text-slate-500 bg-slate-800"
            }`}>
              📦
            </div>
            <h4 className="text-xs font-bold text-white font-mono">Amazon ECR</h4>
            <p className="text-[10px] text-slate-400 mt-1">Contenedores Publicados</p>
            {currentStepIndex > 3 && <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono">✓</span>}
          </div>

          {/* Node 4: Amazon EKS */}
          <div className={`p-4 rounded-xl border text-center relative transition-all duration-300 ${
            currentStepIndex === 5 ? "bg-emerald-500/10 border-emerald-500/50 shadow-md shadow-emerald-500/5" : "bg-slate-900 border-slate-800"
          }`}>
            <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mb-2 ${
              currentStepIndex === 4 ? "bg-purple-500/20 text-purple-400 animate-pulse" : currentStepIndex === 5 ? "bg-slate-800 text-emerald-400" : "bg-slate-805 text-slate-500 bg-slate-800"
            }`}>
              ☸️
            </div>
            <h4 className="text-xs font-bold text-white font-mono">Amazon EKS</h4>
            <p className="text-[10px] text-slate-400 mt-1">Orquestado & Activo</p>
            {currentStepIndex === 5 && <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono">✓</span>}
          </div>

        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Stages list and controller */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-display border-b border-slate-850 pb-2">
              Pipeline Control Room
            </h3>

            {/* Stages overview */}
            <div className="space-y-3 font-mono text-xs">
              {stages.map((stage, sIdx) => {
                const isStageIdle = stage.status === "idle";
                const isStageRunning = stage.status === "running";
                const isStageSuccess = stage.status === "success";

                return (
                  <div key={stage.id} className="flex items-center justify-between p-2.5 rounded bg-slate-950 border border-slate-900">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        isStageRunning 
                          ? "bg-amber-400 animate-ping" 
                          : isStageSuccess 
                          ? "bg-emerald-500" 
                          : "bg-slate-700"
                      }`} />
                      <span className={isStageSuccess ? "text-slate-300 line-through" : "text-white"}>{stage.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {isStageRunning ? "Run..." : isStageSuccess ? "OK" : stage.duration}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Run Trigger or Reset */}
            {!isRunning && !hasRun ? (
              <button
                onClick={handleStartPipeline}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-lg text-xs font-mono tracking-wider uppercase transition shadow-lg shadow-emerald-500/5 flex items-center justify-center gap-1.5"
              >
                <Play className="h-4 w-4 fill-current" />
                Ejecutar Pipeline
              </button>
            ) : isRunning ? (
              <div className="bg-slate-950 p-3 rounded-lg text-center border border-slate-800 flex items-center justify-center gap-2 text-xs font-semibold text-amber-400 animate-pulse">
                <Radio className="h-4 w-4 animate-ping text-amber-500" />
                Procesando Pipeline en AWS...
              </div>
            ) : (
              <button
                onClick={handleStartPipeline}
                className="w-full bg-slate-800 hover:bg-slate-750 text-white border border-slate-700 font-semibold py-3 rounded-lg text-xs font-mono uppercase tracking-wider transition flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="h-4 w-4" />
                Volver a Ejecutar (Despliegue)
              </button>
            )}
          </div>
        </div>

        {/* Live Streaming Terminal */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl h-[335px] flex flex-col justify-between">
            <div className="bg-slate-900 border-b border-slate-850 px-4 py-2 flex items-center justify-between text-xs font-mono text-slate-400 select-none">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
              </span>
              <span>deploy-eks.yml (runner output logs)</span>
              <span className="text-[10px] bg-slate-950 px-1 rounded">Bash</span>
            </div>

            <div 
              ref={terminalRef}
              className="flex-1 p-4 overflow-y-auto font-mono text-[11px] text-slate-350 bg-slate-950/90 whitespace-pre-wrap leading-relaxed scroll-smooth"
            >
              {!hasRun ? (
                <div className="text-slate-550 italic h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                  <Play className="h-8 w-8 text-slate-700 mb-2 animate-bounce" />
                  <p>Inicia el pipeline para iniciar el empaquetado de contenedores de la tienda de perritos.</p>
                </div>
              ) : (
                terminalLog.map((logLine, lIdx) => (
                  <div key={lIdx} className={logLine.startsWith(">>>") ? "text-amber-400 font-bold mt-2" : logLine.startsWith("✅") ? "text-emerald-400 font-bold" : "text-slate-300"}>
                    {logLine}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Trazabilidad: Kubernetes Pod Observability output */}
      {hasRun && !isRunning && (
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-850 pb-3">
            <div>
              <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Trazabilidad: Pods Activos en Cluster AWS EKS
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Valida el estado saludable de los recursos creados en el Namespace <code className="text-amber-400 bg-slate-900 px-1 rounded font-mono text-xs">tienda</code>.
              </p>
            </div>
            <div className="text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-md">
              STATUS: CLUSTER ALIVE
            </div>
          </div>

          {/* Kubectl console response log */}
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto select-all">
            <div className="text-slate-500 mb-2">$ kubectl get pods -n tienda -o wide</div>
            <div className="whitespace-pre">
{`NAME                                   READY   STATUS    RESTARTS   AGE    IP             NODE
frontend-deployment-559d8c4cd7-xklv2   1/1     Running   0          45s    10.0.1.144     ip-10-0-1-10.ec2.internal
frontend-deployment-559d8c4cd7-z92mm   1/1     Running   0          45s    10.0.2.89      ip-10-0-2-12.ec2.internal
backend-deployment-82fc9bcb2f-p91kk    1/1     Running   0          42s    10.0.2.14      ip-10-0-2-12.ec2.internal
db-postgresql-0                        1/1     Running   0          1m     10.0.1.5       ip-10-0-1-10.ec2.internal`}
            </div>

            <div className="text-slate-500 my-3 border-t border-slate-800 pt-2">$ kubectl get services -n tienda</div>
            <div className="whitespace-pre text-amber-300">
{`NAME               TYPE           CLUSTER-IP      EXTERNAL-IP                                                 PORT(S)        AGE
frontend-service   LoadBalancer   172.20.144.12   a872d829ebda9-1112652562.us-east-1.elb.amazonaws.com        80:31254/TCP   44s
backend-service    ClusterIP      172.20.35.89    <none>                                                      5000/TCP       42s`}
            </div>
          </div>

          <div className="p-3.5 bg-cyan-500/5 border border-cyan-500/25 rounded-lg flex gap-3 text-xs text-slate-300">
            <Radio className="h-5 w-5 text-cyan-400 shrink-0" />
            <div>
              <strong className="text-white block mb-0.5">Enlace LoadBalancer:</strong>
              El servicio de frontend expone un balanceador de carga (<em className="font-semibold text-cyan-300">LoadBalancer</em>) con la URL externa provista por AWS. Si entras a esa dirección, podrás acceder a la interfaz de la tienda corriendo desde tus propios pods en Kubernetes.
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onComplete}
              className={`py-2 px-5 rounded-lg font-bold text-xs uppercase tracking-wider font-mono transition ${
                isCompleted 
                  ? "bg-slate-800 border border-slate-705 text-emerald-450 text-emerald-450 cursor-default" 
                  : "bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md shadow-emerald-500/10"
              }`}
            >
              {isCompleted ? "✓ Módulo EKS completado" : "Validar Trazabilidad ECR/EKS"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
