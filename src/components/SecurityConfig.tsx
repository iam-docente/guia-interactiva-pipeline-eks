import React, { useState } from "react";
import { Key, ShieldAlert, CheckCircle, Info, Lock, Eye, EyeOff, Save, Trash2, Plus, Sparkles } from "lucide-react";
import { AWSSecret } from "../types";

interface SecurityConfigProps {
  onComplete: () => void;
  isCompleted: boolean;
}

export default function SecurityConfig({ onComplete, isCompleted }: SecurityConfigProps) {
  // Secrets state
  const [secretsList, setSecretsList] = useState<Record<string, string>>({
    AWS_ACCESS_KEY_ID: "",
    AWS_SECRET_ACCESS_KEY: "",
    AWS_SESSION_TOKEN: ""
  });

  const [visibleSecret, setVisibleSecret] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // New custom secret addition form mock
  const [newSecretName, setNewSecretName] = useState("");
  const [newSecretValue, setNewSecretValue] = useState("");
  const [customSecrets, setCustomSecrets] = useState<Record<string, string>>({});

  const secretsSpecs: AWSSecret[] = [
    {
      name: "AWS_ACCESS_KEY_ID",
      description: "Identificador de clave de acceso provisto por AWS Academy.",
      required: true,
      type: "Cadena de texto confidencial",
      placeholder: "AKIAIOSFODNN7EXAMPLE",
      helpText: "Se utiliza en la acción configure-aws-credentials."
    },
    {
      name: "AWS_SECRET_ACCESS_KEY",
      description: "La clave secreta asociada con el identificador anterior.",
      required: true,
      type: "Clave secreta cifrada",
      placeholder: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
      helpText: "Indispensable para firmar peticiones de cifrado en AWS."
    },
    {
      name: "AWS_SESSION_TOKEN",
      description: "Token de sesión temporal requerido para AWS Academy Learner Lab.",
      required: true,
      type: "Token temporal extendido",
      placeholder: "FwoGZXIvYXdzEBYaMDF... (Token excesivamente largo)",
      helpText: "¡EXPIRA CADA 3-4 HORAS! Si el token expira, tu pipeline lanzará error 'ExpiredToken'."
    }
  ];

  const handleSaveSecrets = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretsList.AWS_ACCESS_KEY_ID || !secretsList.AWS_SECRET_ACCESS_KEY || !secretsList.AWS_SESSION_TOKEN) {
      alert("Por favor completa los tres secretos fundamentales obligatorios de AWS Academy!");
      return;
    }
    setIsSaved(true);
  };

  const handleAddCustomSecret = () => {
    if (!newSecretName.trim() || !newSecretValue.trim()) return;
    const formattedName = newSecretName.toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    setCustomSecrets(prev => ({ ...prev, [formattedName]: newSecretValue }));
    setNewSecretName("");
    setNewSecretValue("");
  };

  const handleRemoveCustomSecret = (key: string) => {
    const next = { ...customSecrets };
    delete next[key];
    setCustomSecrets(next);
  };

  const toggleVisibility = (key: string) => {
    setVisibleSecret(prev => (prev === key ? null : key));
  };

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="bg-gradient-to-r from-amber-950/40 to-slate-900 border border-amber-800/20 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase font-display">MÓDULO 2</span>
          <h2 className="text-xl font-bold font-display text-white mt-1">Configuración de Seguridad</h2>
          <p className="text-xs text-slate-450 mt-1">
            Protege tus credenciales en GitHub Secrets. Aprende a conectarte con las restricciones de AWS Academy.
          </p>
        </div>
      </div>

      {/* Critical Alert Banner for AWS Academy Learner Lab */}
      <div className="bg-amber-400/10 border-2 border-amber-450/40 p-4 rounded-xl space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-amber-400/5 rotate-12">
          <ShieldAlert className="h-44 w-12" />
        </div>
        <div className="flex items-center gap-2.5 text-amber-400">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <h3 className="text-sm font-bold uppercase tracking-wider font-display">
            Alerta Crítica: Credenciales Temporales de AWS Academy
          </h3>
        </div>
        <div className="text-xs leading-relaxed text-slate-200">
          En los laboratorios de <strong className="text-amber-300">AWS Academy Learner Lab</strong>, el usuario dispone únicamente de credenciales temporales. El token <code className="text-xs bg-slate-950 px-1 py-0.2 rounded border border-slate-800 font-mono text-amber-400 font-bold">AWS_SESSION_TOKEN</code> expira aproximadamente cada <strong className="text-white font-semibold">3 a 4 horas</strong>.
          <p className="mt-2 text-slate-350">
            Si dejas de trabajar y retomas tu actividad al día siguiente, tu pipeline fallará con el error <strong className="text-red-400 font-mono">ExpiredToken - The security token included in the request is expired</strong>. 
            <span className="text-amber-300 font-semibold"> Debes actualizar los 3 secrets en tu GitHub antes de volver a correr el pipeline.</span>
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Mock GitHub Secrets Panel */}
        <div className="lg:col-span-2 space-y-4">
          <form onSubmit={handleSaveSecrets} className="bg-slate-950 rounded-xl border border-slate-800 p-5 space-y-5 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="text-slate-500 h-4 w-4" />
                <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                  Configuración de GitHub Action Secrets
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-550 uppercase">
                mi-usuario / tienda-perritos-eks
              </span>
            </div>

            <div className="space-y-4">
              {secretsSpecs.map((spec) => {
                const isCustomVisible = visibleSecret === spec.name;
                return (
                  <div key={spec.name} className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1">
                        {spec.name}
                        {spec.required && <span className="text-amber-400 text-xs">*</span>}
                      </label>
                      <span className="text-[9px] font-mono text-slate-500 uppercase">
                        {spec.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-450">{spec.description}</p>
                    
                    <div className="relative">
                      <input
                        type={isCustomVisible ? "text" : "password"}
                        value={secretsList[spec.name]}
                        required={spec.required}
                        onChange={(e) => setSecretsList({ ...secretsList, [spec.name]: e.target.value })}
                        placeholder={spec.placeholder}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-3 pr-10 py-2 text-xs font-mono text-amber-300 placeholder-slate-700 focus:outline-none focus:border-amber-400/50"
                      />
                      <button
                        type="button"
                        onClick={() => toggleVisibility(spec.name)}
                        className="absolute right-2 top-1.5 p-1 text-slate-500 hover:text-white transition"
                      >
                        {isCustomVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 font-serif leading-relaxed italic">{spec.helpText}</p>
                  </div>
                );
              })}

              {/* Dynamic list of custom secrets */}
              {Object.keys(customSecrets).length > 0 && (
                <div className="border-t border-slate-850 pt-4 mt-4 space-y-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Secretos Adicionales Añadidos</span>
                  {Object.entries(customSecrets).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Key className="h-3.5 w-3.5 text-amber-400" />
                        <span className="text-slate-300">{k}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-650 font-sans">••••••••</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomSecret(k)}
                          className="p-1 hover:text-red-400 transition text-slate-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-850">
              <span className="text-[10px] text-slate-450 font-serif">
                * Requerido por la acción AWS configure-aws-credentials.
              </span>
              <button
                type="submit"
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-4 py-2 rounded-lg text-xs font-mono flex items-center gap-1.5 transition shadow shadow-amber-400/5 focus:outline-none"
              >
                <Save className="h-3.5 w-3.5" />
                Validar y Registrar Secrets
              </button>
            </div>
          </form>
        </div>

        {/* Side panel for learning information & custom secret simulation */}
        <div className="space-y-4">
          
          {/* Add extra mock secrets */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5 text-amber-400" />
              Simular más Secretos
            </h4>
            <p className="text-[11px] text-slate-400">
              ¿Quieres registrar variables personalizadas como el nombre de tu repositorio de ECR? Hazlo aquí.
            </p>
            <div className="space-y-2 mt-2">
              <input
                type="text"
                value={newSecretName}
                onChange={(e) => setNewSecretName(e.target.value)}
                placeholder="Nombre (ej: REGION)"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono placeholder-slate-700 text-white"
              />
              <input
                type="text"
                value={newSecretValue}
                onChange={(e) => setNewSecretValue(e.target.value)}
                placeholder="Valor"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono placeholder-slate-700 text-white"
              />
              <button
                type="button"
                onClick={handleAddCustomSecret}
                className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-755 text-xs font-mono py-1 rounded"
              >
                Añadir Variable
              </button>
            </div>
          </div>

          <div className="bg-slate-900/30 p-4 border border-slate-800 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              ¿Por qué Secrets?
            </h4>
            <p className="text-[11px] text-slate-300 leading-snug">
              Nunca subas contraseñas, secretos, ni credenciales de AWS directamente en tus archivos de código o YAML de GitHub. 
            </p>
            <p className="text-[11px] text-slate-300 leading-snug">
              Al guardar los secretos en <strong className="text-white font-semibold">GitHub Secrets</strong>, los valores quedan cifrados de forma asimétrica y no podrán ser leídos directamente por nadie (ni siquiera por ti). Solo la máquina virtual que corre el pipeline podrá descifrarlos dinámicamente en memoria durante la ejecución.
            </p>
          </div>

          {/* Validation Status Card */}
          {isSaved && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle className="h-4.5 w-4.5" />
                <span className="text-xs font-bold font-mono uppercase tracking-wider">¡Secretos guardados virtualmente!</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Buen trabajo. Tus credenciales ya están configuradas para la acción de configure-aws-credentials dentro del runner. Ya podemos proceder con el archivo YAML del Workflow.
              </p>
              
              <button
                onClick={onComplete}
                className={`w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded text-[11px] uppercase tracking-wider font-mono transition mt-3 ${
                  isCompleted ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                {isCompleted ? "✓ Secrets listos!" : "Marcar Completado"}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
