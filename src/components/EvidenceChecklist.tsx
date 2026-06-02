import React, { useState } from "react";
import { CheckSquare, Square, Download, FileText, Award, Star, ListCollapse, Printer, Sparkles, CheckCircle2 } from "lucide-react";
import { EvidenceItem } from "../types";

interface EvidenceChecklistProps {
  onComplete: () => void;
  isCompleted: boolean;
  completedStepsCount: number;
}

export default function EvidenceChecklist({ onComplete, isCompleted, completedStepsCount }: EvidenceChecklistProps) {
  
  // High fidelity list of DUOC required screenshots based on official syllabus
  const [evidences, setEvidences] = useState<EvidenceItem[]>([
    {
      id: "ev_repo",
      title: "Repositorio GitHub en Privado",
      description: "Captura que demuestre la creación del repositorio tienda-perritos-eks, mostrando el candado de 'Private repo' en la parte superior.",
      checked: false,
      category: "Módulo 1: Entorno",
      recommendation: "Muestra tu usuario de GitHub y la estructura inicial de carpetas en la rama main."
    },
    {
      id: "ev_secrets",
      title: "Secrets Registrados en Actions",
      description: "Captura de la vista Settings -> Secrets and variables -> Actions con las variables AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY y AWS_SESSION_TOKEN configuradas.",
      checked: false,
      category: "Módulo 2: Seguridad",
      recommendation: "Los secrets deben figurar como cargados ('Update' visible), no muestres los valores reales por seguridad."
    },
    {
      id: "ev_yaml",
      title: "Archivo deploy-eks.yml en .github",
      description: "Captura de tu IDE (VS Code o editor similar) mostrando la ruta exacta del archivo .github/workflows/deploy-eks.yml abierto.",
      checked: false,
      category: "Módulo 3: Workflow",
      recommendation: "Destaca especialmente el bloque de configure-aws-credentials y la sección de deploy con kubectl."
    },
    {
      id: "ev_actions_success",
      title: "Pipeline Completado (Check Verde)",
      description: "Captura de la pestaña GitHub Actions con el tick de éxito color verde de tu pipeline para el último push.",
      checked: false,
      category: "Módulo 4: Simulación",
      recommendation: "Expande la etapa de Deploy a EKS para validar que demoró pocos segundos y no arrojó errores."
    },
    {
      id: "ev_ecr_registry",
      title: "Imágenes cargadas en Amazon ECR",
      description: "Captura de la consola de administración AWS Web Console en la sección de Elastic Container Registry mostrando las imágenes de tu tienda.",
      checked: false,
      category: "Módulo 4: Simulación",
      recommendation: "Valida la etiqueta 'latest' y la URI remota asociada a tu id de cuenta de AWS Academy."
    },
    {
      id: "ev_kubectl_pods",
      title: "Pods Corriendo con kubectl get pods",
      description: "Captura de tu terminal local ejecutando 'kubectl get pods -n tienda', mostrando el status 'Running' de todos los microservicios.",
      checked: false,
      category: "Módulo 4: Simulación",
      recommendation: "Asegúrate de que no haya pods en error 'CrashLoopBackOff' o 'ImagePullBackOff'."
    }
  ]);

  const [exporterText, setExporterText] = useState("");
  const [showExporter, setShowExporter] = useState(false);

  const handleToggleCheck = (id: string) => {
    setEvidences(prev => 
      prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item)
    );
  };

  const handleGenerateReport = () => {
    const checkedList = evidences.filter(e => e.checked);
    const pptOutline = `
========================================================================
ESTRUCTURA DE EVALUACIÓN: PRESENTACIÓN EXAMEN TRANSVERSAL DEVOPS
Asignatura: Introducción a Herramientas DevOps (ISY1101) - DUOC-UC
========================================================================

DIAPOSITIVA 1: Portada oficial (Integrantes, Asignatura, Docente, Fecha)
DIAPOSITIVA 2: Repositorio en GitHub 
  * Captura de Evidencia: "${evidences[0].title}"
  * Estado: [${evidences[0].checked ? "VALIDADO" : "PENDIENTE DE CAPTURA"}]
  * Notas de Desarrollo: Inicialización mediante $ git init y estructura de submódulos.

DIAPOSITIVA 3: Configuración de GitHub Secrets & Seguridad
  * Captura de Evidencia: "${evidences[1].title}"
  * Estado: [${evidences[1].checked ? "VALIDADO" : "PENDIENTE DE CAPTURA"}]
  * Criterio: Demostración de credenciales temporales del Learner Lab.

DIAPOSITIVA 4: Explicación de deploy-eks.yml (Workflow)
  * Captura de Evidencia: "${evidences[2].title}"
  * Estado: [${evidences[2].checked ? "VALIDADO" : "PENDIENTE DE CAPTURA"}]
  * Conceptos explicados: Contenedorización, Orquestación y Reproducibilidad.

DIAPOSITIVA 5: Ejecución CI/CD (GitHub Actions)
  * Captura de Evidencia: "${evidences[3].title}" y "${evidences[4].title}"
  * Estado: [${evidences[3].checked ? "VALIDADO" : "PENDIENTE DE CAPTURA"}]
  * Concepto: Validación de empaquetado Docker y publicación en Amazon ECR.

DIAPOSITIVA 6: Cluster AWS EKS y Trazabilidad de Pods
  * Captura de Evidencia: "${evidences[5].title}"
  * Estado: [${evidences[5].checked ? "VALIDADO" : "PENDIENTE DE CAPTURA"}]
  * Comprobación: Consulta pod redundante con namespace aislado.

Criterios de Logro Alianzados (IL 4.1):
- Automatización de despliegue mediante runners independientes.
- Seguridad robusta ocultando hashes y AWS_SESSION_TOKEN de la vista del público.
========================================================================
`;
    setExporterText(pptOutline);
    setShowExporter(true);
  };

  const checkedCount = evidences.filter(e => e.checked).length;
  const isSyllabusDone = checkedCount === evidences.length;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 to-slate-900 border border-purple-900/25 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">MÓDULO 5</span>
          <h2 className="text-xl font-bold font-display text-white mt-1">Checklist de Evidencias de Entrega</h2>
          <p className="text-xs text-slate-450 mt-1">
            Marca las capturas de pantalla de AWS y GitHub solicitadas por la pauta oficial para armar tu presentación PPT final.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Interactive Checklist list */}
        <div className="lg:col-span-2 space-y-3">
          {evidences.map((item) => (
            <div 
              key={item.id}
              onClick={() => handleToggleCheck(item.id)}
              className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3.5 ${
                item.checked 
                  ? "bg-purple-900/10 border-purple-550/30 text-slate-200" 
                  : "bg-slate-900/30 border-slate-850 hover:bg-slate-800/40 text-slate-300"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {item.checked ? (
                  <CheckSquare className="h-5 w-5 text-purple-400 fill-purple-950" />
                ) : (
                  <Square className="h-5 w-5 text-slate-600" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wide">
                    {item.category}
                  </span>
                  <span className={`text-[9px] font-sans px-1.5 py-0.2 rounded font-bold ${
                    item.checked ? "bg-purple-500/20 text-purple-300" : "bg-slate-800 text-slate-400"
                  }`}>
                    {item.checked ? "✓ Capturado" : "Pendiente"}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{item.title}</h3>
                <p className="text-xs text-slate-450 leading-relaxed mt-1">{item.description}</p>
                <p className="text-[11px] text-purple-350 italic mt-1.5 font-serif">💡 Tip del profe: {item.recommendation}</p>
              </div>
            </div>
          ))}
        </div>

        {/* PPT slides and IL Achievement Summary panel */}
        <div className="space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Award className="h-4 w-4 text-purple-400 animate-pulse" />
              Estado de Evidencias
            </h3>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-450">Capturas listas:</span>
                <span className="text-purple-400 font-bold">{checkedCount} de {evidences.length}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-purple-500 h-full transition-all duration-300" 
                  style={{ width: `${Math.round((checkedCount / evidences.length) * 100)}%` }}
                />
              </div>
            </div>

            <button
              onClick={handleGenerateReport}
              className="w-full bg-purple-500 hover:bg-purple-600 text-slate-950 font-bold py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/5 focus:outline-none"
            >
              <FileText className="h-3.5 w-3.5" />
              Obtener Guión del PPT
            </button>
          </div>

          {/* Key DevOps accomplishments */}
          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              Indicadores Resumen (IL 4.1)
            </h4>
            
            <ul className="space-y-3 font-mono text-[10px] text-slate-400">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400">✔</span>
                <span><strong>Automatización:</strong> Capacidad para diagramar e instanciar un pipeline YAML completo en Actions de manera continua.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400">✔</span>
                <span><strong>Seguridad de Datos:</strong> Conocimientos para ocultar claves lógicas de AWS Academy mediante variables cifradas de GitHub.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400">✔</span>
                <span><strong>Análisis de Orquestación:</strong> Verificación y lectura de estado de Pods en clústeres redundantes mediante comandos remotos de kubectl.</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-900/40 p-2 rounded-lg">
            <button
              onClick={onComplete}
              disabled={!isSyllabusDone}
              className={`w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider font-mono transition ${
                isCompleted 
                  ? "bg-slate-800 border border-slate-705 text-emerald-450 text-emerald-450 cursor-default" 
                  : !isSyllabusDone 
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850" 
                  : "bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md shadow-emerald-500/10"
              }`}
            >
              {isCompleted ? "✓ Examen validado!" : "Finalizar Examen de DevOps"}
            </button>
          </div>
        </div>

      </div>

      {/* Copy-paste Report text output area */}
      {showExporter && (
        <div className="bg-slate-950 rounded-xl border border-slate-850 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Estructura Sugerida para tu PPT (Examen DUOC-UC)
            </h4>
            <button
              onClick={() => {
                navigator.clipboard.writeText(exporterText);
                alert("Guión copiado al portapapeles con éxito.");
              }}
              className="bg-slate-800 hover:bg-slate-750 text-xs px-2.5 py-1 text-slate-300 rounded border border-slate-700"
            >
              Copiar Todo
            </button>
          </div>
          <pre className="bg-slate-900 p-4 rounded text-[11px] font-mono text-slate-350 overflow-x-auto whitespace-pre leading-5 selection:bg-purple-900">
            {exporterText}
          </pre>
        </div>
      )}
    </div>
  );
}
