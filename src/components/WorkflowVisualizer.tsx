import React, { useState } from "react";
import { FileCode, HelpCircle, Laptop, Settings, Terminal, ShieldAlert, Cpu, Sparkles, Server } from "lucide-react";

interface WorkflowVisualizerProps {
  onComplete: () => void;
  isCompleted: boolean;
}

export default function WorkflowVisualizer({ onComplete, isCompleted }: WorkflowVisualizerProps) {
  const [activeTab, setActiveTab] = useState<"yaml" | "dockerfile" | "k8s_deployment">("yaml");
  const [selectedblock, setSelectedBlock] = useState<string | null>("aws_setup");

  // Custom educational guidelines mapping to steps which explains "contenedorizacion, orquestacion, reproducibilidad"
  const conceptsMap: Record<string, { title: string; concept: "contenedorizacion" | "orquestacion" | "reproducibilidad" | "seguridad"; term: string; body: string; codeExcerpt: string }> = {
    trigger: {
      title: "Activación del Pipeline (on: push)",
      concept: "reproducibilidad",
      term: "Integración Continua (CI)",
      body: "Este bloque indica que el pipeline se activará automáticamente cada vez que un estudiante haga un 'git push' a la rama principal (main). Esto garantiza la reproducibilidad: cada cambio en el código se somete exactamente al mismo pipeline de validación y ensamble de inmediato, anulando el clásico 'pero en mi computador sí funciona'.",
      codeExcerpt: "on:\n  push:\n    branches: [ 'main' ]"
    },
    aws_setup: {
      title: "Configuración de AWS configure-aws-credentials",
      concept: "seguridad",
      term: "Integración de Secrets Temporales",
      body: "Utiliza las credenciales guardadas en GitHub Secrets. En las asignaturas de DUOC, el AWS_SESSION_TOKEN es obligatorio debido a que operamos en AWS Academy Labs (que tiene roles temporales). Configura la región estadounidense 'us-east-1' para conectarnos a nuestro registro ECR y al cluster de EKS.",
      codeExcerpt: "uses: aws-actions/configure-aws-credentials@v1\nwith:\n  aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}\n  aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}\n  aws-session-token: ${{ secrets.AWS_SESSION_TOKEN }}"
    },
    docker_build: {
      title: "Compilación de Imágenes Docker y Contenedorización",
      concept: "contenedorizacion",
      term: "Contenedorización",
      body: "La contenedorización empaqueta el microservicio (ej. frontend react) con sus dependencias exactas, librerías y sistema operativo liviano en una 'Imagen'. Esto asegura que el código funcione de manera idéntica en el clúster de EKS en la nube de AWS como lo hizo en tu local.",
      codeExcerpt: "run: |\n  docker build -t tienda-frontend:latest ./frontend\n  docker tag tienda-frontend:latest ${{ steps.ecr.outputs.registry }}/tienda-frontend:latest"
    },
    docker_push: {
      title: "Publicación en el Registro Amazon ECR",
      concept: "contenedorizacion",
      term: "Registro de Imágenes",
      body: "Sube las imágenes locales al repositorio de Amazon Elastic Container Registry (ECR). Una vez almacenadas, el clúster de Kubernetes en EKS podrá descargarlas desde ahí de forma privada y segura para instanciar los Pods de la tienda de perritos.",
      codeExcerpt: "run: |\n  docker push ${{ steps.ecr.outputs.registry }}/tienda-frontend:latest"
    },
    kube_deploy: {
      title: "Despliegue Orquestado en Kubernetes EKS",
      concept: "orquestacion",
      term: "Orquestación en Kubernetes",
      body: "La orquestación coordina qué servidores (Nodos) correrán tus contenedores, controlando la salud de los Pods (si uno muere, levanta otro automáticamente), enrutando el tráfico de Internet y balanceando la carga. Con la orden 'kubectl apply -f k8s/' le indicamos a EKS la especificación deseada para nuestro Namespace, Deployments y Servicios de la tienda.",
      codeExcerpt: "run: |\n  aws eks update-kubeconfig --region us-east-1 --name tienda-perritos-eks\n  kubectl apply -f k8s/namespace.yml\n  kubectl apply -f k8s/"
    }
  };

  const codeFiles = {
    yaml: `name: Deploy To Amazon EKS Cluster
on:
  push:
    branches: [ "main" ] # Se activa con cada push a la rama main

jobs:
  deploy:
    name: Build, Publish and Deploy to EKS
    runs-on: ubuntu-latest

    steps:
    - name: Checkout Code from Github
      uses: actions/checkout@v3

    # --- CONFIGURAR SEGURIDAD CON SECRETS DE AWS ACADEMY ---
    - name: Configure AWS Credentials
      uses: aws-actions/configure-aws-credentials@v1
      with:
        aws-access-key-id: \${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: \${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-session-token: \${{ secrets.AWS_SESSION_TOKEN }}
        aws-region: us-east-1

    - name: Login to Amazon ECR
      id: login-ecr
      uses: aws-actions/amazon-ecr-login@v1

    # --- CONTENEDORIZACIÓN (BUILD DE IMÁGENES DOCKER) ---
    - name: Build, tag, and push frontend image to Amazon ECR
      env:
        ECR_REGISTRY: \${{ steps.login-ecr.outputs.registry }}
        ECR_REPOSITORY: tienda-frontend
        IMAGE_TAG: latest
      run: |
        docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG ./frontend
        docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG

    # --- ORQUESTACIÓN (DESPLIEGUE EN AMAZON EKS CLUSTER) ---
    - name: Update Kubeconfig & Deploy to Amazon EKS
      run: |
        # Descarga la configuración de acceso al EKS de AWS Academy
        aws eks update-kubeconfig --region us-east-1 --name tienda-perritos-eks
        
        # Aplica todos los manifiestos YAML en orden
        kubectl apply -f k8s/namespace.yml
        kubectl apply -f k8s/`,
    
    dockerfile: `# Dockerfile (tienda-perritos-eks/frontend/Dockerfile)
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Servidor estático ultra liviano para producción
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
ENTRYPOINT ["nginx", "-g", "daemon off;"]`,
    
    k8s_deployment: `# Deployment YAML (tienda-perritos-eks/k8s/deployment.yml)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend-deployment
  namespace: tienda # Espacio de nombres aislado de la tienda
  labels:
    app: tienda-frontend
spec:
  replicas: 2 # Kubernetes mantendrá 2 réplicas redundantes del Pod
  selector:
    matchLabels:
      app: tienda-frontend
  template:
    metadata:
      labels:
        app: tienda-frontend
    spec:
      containers:
      - name: frontend
        image: AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/tienda-frontend:latest
        ports:
        - containerPort: 80
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "200m"
            memory: "256Mi"`
  };

  const getConceptColor = (concept: string) => {
    switch (concept) {
      case "contenedorizacion": return "bg-cyan-500/10 border-cyan-400 text-cyan-300";
      case "orquestacion": return "bg-amber-500/10 border-amber-400 text-amber-300";
      case "reproducibilidad": return "bg-emerald-500/10 border-emerald-400 text-emerald-300";
      default: return "bg-purple-500/10 border-purple-400 text-purple-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 to-slate-900 border border-blue-900/25 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">MÓDULO 3</span>
          <h2 className="text-xl font-bold font-display text-white mt-1 font-display">El Workflow YAML de DevOps</h2>
          <p className="text-xs text-slate-450 mt-1">
            Explora las etapas de tu pipeline y aprende los fundamentos conceptuales interactuando directamente con el código.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Interactive Code Visualizer Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
            {/* Tab Headers */}
            <div className="bg-slate-900 px-4 py-2 flex items-center gap-2 border-b border-slate-850 overflow-x-auto whitespace-nowrap">
              <button
                onClick={() => { setActiveTab("yaml"); setSelectedBlock("aws_setup"); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition ${
                  activeTab === "yaml" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-450 hover:text-white"
                }`}
              >
                <FileCode className="h-3.5 w-3.5 text-amber-400" />
                deploy-eks.yml (Workflow)
              </button>
              <button
                onClick={() => { setActiveTab("dockerfile"); setSelectedBlock("docker_build"); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition ${
                  activeTab === "dockerfile" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-450 hover:text-white"
                }`}
              >
                <FileCode className="h-3.5 w-3.5 text-cyan-400" />
                Dockerfile (Frontend)
              </button>
              <button
                onClick={() => { setActiveTab("k8s_deployment"); setSelectedBlock("kube_deploy"); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition ${
                  activeTab === "k8s_deployment" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-450 hover:text-white"
                }`}
              >
                <FileCode className="h-3.5 w-3.5 text-purple-400" />
                deployment.yml (Kubernetes)
              </button>
            </div>

            {/* Code Content and Clickable Overlays */}
            <div className="p-4 bg-slate-950 text-slate-300 font-mono text-[11px] overflow-auto max-h-[460px] leading-relaxed relative">
              
              {activeTab === "yaml" ? (
                <div className="space-y-4">
                  <div className="text-slate-500 italic text-[10px] pb-2 border-b border-slate-900">
                    💡 CONSEJO pedagógico: Haz clic en las etiquetas destacadas a la derecha para revelar la explicación de la pauta.
                  </div>

                  {/* Code Line Segments with corresponding highlights */}
                  <div className="space-y-2">
                    
                    {/* Block Trigger */}
                    <div 
                      onClick={() => setSelectedBlock("trigger")}
                      className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between group ${
                        selectedblock === "trigger" ? "bg-emerald-500/10 border-l border-emerald-400" : "hover:bg-slate-900/60"
                      }`}
                    >
                      <div>
                        <span className="text-yellow-405 text-emerald-400 font-bold">on: push → branches main</span>
                        <p className="text-[10px] text-slate-500">Mapeo del webhook automático de GitHub</p>
                      </div>
                      <span className="text-[9px] bg-slate-900 text-emerald-400/80 px-2 py-0.5 rounded border border-emerald-500/25 uppercase font-bold font-sans">
                        Reproducibilidad
                      </span>
                    </div>

                    {/* Block AWS configure */}
                    <div 
                      onClick={() => setSelectedBlock("aws_setup")}
                      className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between group ${
                        selectedblock === "aws_setup" ? "bg-amber-400/15 border-l border-amber-400" : "hover:bg-slate-900/60"
                      }`}
                    >
                      <div>
                        <span className="text-amber-300 font-bold">uses: configure-aws-credentials@v1</span>
                        <p className="text-[10px] text-slate-500">Configuración de Secrets de AWS Academy</p>
                      </div>
                      <span className="text-[9px] bg-slate-900 text-amber-300/80 px-2 py-0.5 rounded border border-amber-400/30 uppercase font-bold font-sans">
                        AWS Secrets
                      </span>
                    </div>

                    {/* Block Docker Build */}
                    <div 
                      onClick={() => setSelectedBlock("docker_build")}
                      className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between group ${
                        selectedblock === "docker_build" ? "bg-cyan-500/10 border-l border-cyan-400" : "hover:bg-slate-900/60"
                      }`}
                    >
                      <div>
                        <span className="text-cyan-400 font-bold">docker build ./frontend tienda-frontend:latest</span>
                        <p className="text-[10px] text-slate-500">Contenedorización en entornos aislados</p>
                      </div>
                      <span className="text-[9px] bg-slate-900 text-cyan-400/85 px-2 py-0.5 rounded border border-cyan-500/25 uppercase font-bold font-sans">
                        Contenedorización
                      </span>
                    </div>

                    {/* Block Docker Push */}
                    <div 
                      onClick={() => setSelectedBlock("docker_push")}
                      className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between group ${
                        selectedblock === "docker_push" ? "bg-cyan-500/10 border-l border-cyan-400" : "hover:bg-slate-900/60"
                      }`}
                    >
                      <div>
                        <span className="text-cyan-400 font-bold">docker push $ECR_REGISTRY/tienda-frontend:latest</span>
                        <p className="text-[10px] text-slate-500">Publicación en registro remoto de AWS</p>
                      </div>
                      <span className="text-[9px] bg-slate-900 text-cyan-400/85 px-2 py-0.5 rounded border border-cyan-500/25 uppercase font-bold font-sans">
                        Amazon ECR
                      </span>
                    </div>

                    {/* Block Kube deploy */}
                    <div 
                      onClick={() => setSelectedBlock("kube_deploy")}
                      className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between group ${
                        selectedblock === "kube_deploy" ? "bg-amber-400/15 border-l border-amber-400" : "hover:bg-slate-900/60"
                      }`}
                    >
                      <div>
                        <span className="text-amber-400 font-bold">kubectl apply -f k8s/ (EKS Deploy)</span>
                        <p className="text-[10px] text-slate-500">Orquestación de Pods redundantes</p>
                      </div>
                      <span className="text-[9px] bg-slate-900 text-amber-400/85 px-2 py-0.5 rounded border border-amber-400/30 uppercase font-bold font-sans">
                        Orquestación EKS
                      </span>
                    </div>

                  </div>

                  {/* Preformatted static preview box */}
                  <pre className="bg-slate-950 p-3 rounded-lg border border-slate-900 font-mono text-[10px] text-slate-400 overflow-x-auto whitespace-pre leading-5">
                    {codeFiles.yaml}
                  </pre>
                </div>
              ) : (
                <pre className="bg-slate-950 p-3 rounded-lg border border-slate-900 text-[10px] text-slate-350 overflow-x-auto whitespace-pre leading-5">
                  {codeFiles[activeTab]}
                </pre>
              )}

            </div>
          </div>
        </div>

        {/* Dynamic Concept Explanation Panel */}
        <div className="space-y-4">
          
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="text-amber-400 h-4.5 w-4.5" />
              <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                ¿Qué está pasando aquí?
              </h3>
            </div>
            
            {selectedblock && conceptsMap[selectedblock] ? (
              <div className="space-y-3">
                <span className={`inline-block px-2 py-0.5 rounded border text-[10px] uppercase font-mono font-bold ${
                  getConceptColor(conceptsMap[selectedblock].concept)
                }`}>
                  {conceptsMap[selectedblock].concept.toUpperCase()}
                </span>
                
                <h4 className="text-sm font-bold text-white font-display">
                  {conceptsMap[selectedblock].title}
                </h4>

                <div className="bg-slate-950 p-2.5 rounded border border-slate-850 text-[10px] font-mono text-amber-300">
                  {conceptsMap[selectedblock].codeExcerpt}
                </div>

                <div className="text-xs text-slate-300 leading-relaxed font-sans space-y-2">
                  <p className="font-semibold text-slate-100 italic">
                    Concepto clave: {conceptsMap[selectedblock].term}
                  </p>
                  <p>{conceptsMap[selectedblock].body}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                Selecciona alguna de las etapas del pipeline a la izquierda para inspeccionar detalladamente las mejores prácticas y conceptos de evaluación de DevOps ISY1101.
              </p>
            )}
          </div>

          {/* Quick Quiz Card inside visualizer */}
          <div className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Laptop className="h-4 w-4 text-cyan-400" />
              Estructura Dockerfile
            </h4>
            <p className="text-[11px] text-slate-400 leading-snug">
              Un Dockerfile multietapa (<em className="text-cyan-300 font-sans">Multi-stage Build</em>) como el configurado para el frontend de React permite instalar herramientas pesadas solo para la compilación, y luego exportar solo los archivos html/js estáticos a un servidor Nginx ultraliviano, minimizando la superficie de ataque y el tamaño final del contenedor de <span className="font-semibold text-white">450MB a sólo 22MB</span>.
            </p>
          </div>

          <div className="bg-slate-900/30 p-2 rounded-xl">
            <button
              onClick={onComplete}
              className={`w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider font-mono transition ${
                isCompleted 
                  ? "bg-slate-800 border border-slate-705 text-emerald-450 text-emerald-450 cursor-default" 
                  : "bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md shadow-emerald-500/10"
              }`}
            >
              {isCompleted ? "✓ Módulo YAML completado" : "Entendí el archivo deploy-eks.yml"}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
