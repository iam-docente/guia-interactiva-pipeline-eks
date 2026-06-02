import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy load Gemini client to avoid crash if API key is not present immediately
let ai: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// REST-API endpoint for DevOps Mentor
app.post("/api/mentor/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    
    let client;
    try {
      client = getGeminiClient();
    } catch (e: any) {
      // Pedagogical fallback if Gemini API Key isn't configured
      console.warn("Gemini API key is missing. Using offline simulated mentor responses.");
      const fallbackResponse = getSimulatedResponse(message);
      return res.json({ text: fallbackResponse });
    }

    const systemInstruction = `
Eres el Profesor DevOps Virtual de DUOC-UC para la asignatura "Introducción a Herramientas DevOps" (ISY1101).
Orientas a estudiantes de 3er año de Ingeniería Informática en la Actividad 3.4 (Pipeline de DevOps - GitHub Actions con Amazon EKS).
Tu tono es pedagógico, cercano, asertivo, con modismos chilenos sutiles pero profesionales ("chicos", "estimado", "ojo ahí", "vamos con todo", "pipeline de lujo").

Siempre refuerza:
1. La importancia vital de renovar el AWS_SESSION_TOKEN de AWS Academy. Les expira cada 4 horas y causa que el deploy de EKS falle lanzando "Unauthorized" o "ExpiredToken".
2. La estructura correcta: tienda-perritos-eks con carpetas para frontend, backend, db y k8s.
3. El archivo .github/workflows/deploy-eks.yml que automatiza: Build npm -> Docker build -> Push a Amazon ECR -> Deploy con kubectl a EKS.
4. El rol del Namespace (tienda) y verificar los Pods con 'kubectl get pods -n tienda'.

Responde en un formato de Markdown bien formateado, usando listas con viñetas, bloques de código útiles, negritas, etc. Explica siempre el trasfondo para que el alumno aprenda y no solo copie.
`;

    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((item: any) => {
        contents.push({
          role: item.role === "user" ? "user" : "model",
          parts: [{ text: item.text }]
        });
      });
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    let generatedText = "";

    // Resilient fallback logic for Gemini APIs under load
    try {
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });
      generatedText = response.text || "";
    } catch (primaryError: any) {
      console.warn("Primary model (gemini-3.5-flash) failed or high demand. Trying backup model... Error:", primaryError.message || primaryError);
      
      try {
        const response = await client.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });
        generatedText = response.text || "";
        console.log("Resilient fallback to gemini-3.1-flash-lite succeeded!");
      } catch (backupError: any) {
        console.warn("Backup model (gemini-3.1-flash-lite) also failed. Falling back to offline simulator... Error:", backupError.message || backupError);
        generatedText = getSimulatedResponse(message);
      }
    }

    res.json({ text: generatedText || "No logré procesar tu respuesta, estimado. ¿Puedes repetirme la pregunta?" });
  } catch (error: any) {
    console.error("General error in mentor endpoint handler:", error);
    const fallbackResponse = getSimulatedResponse(req.body?.message || "");
    res.json({ text: fallbackResponse });
  }
});

// A robust list of offline simulated DUOC-UC DevOps mentor responses for high-fidelity fallback
function getSimulatedResponse(message: string): string {
  const msgLower = message.toLowerCase();
  
  if (msgLower.includes("secret") || msgLower.includes("token") || msgLower.includes("aws_session")) {
    return `### 💡 Profe DevOps: Ojo con los AWS Secrets de AWS Academy

Estimado, recuerda que en **AWS Academy Learner Lab**, las credenciales de la consola AWS son **temporales** y expiran aproximadamente cada 3 o 4 horas. 

Si tu pipeline arrojó un error en el paso de \`kubectl apply\` o \`aws ecr public get-login-password\`, lo más probable es que se haya vencido tu \`AWS_SESSION_TOKEN\`.

**Cómo solucionarlo en GitHub:**
1. Ve a la consola de AWS Academy y presiona el botón **AWS Details**.
2. Copia todo el bloque de credenciales que se muestra en la sección de texto.
3. Ve a tu repositorio en GitHub $\\rightarrow$ **Settings** $\\rightarrow$ **Secrets and variables** $\\rightarrow$ **Actions**.
4. Actualiza los siguientes secretos con sus valores nuevos:
   - \`AWS_ACCESS_KEY_ID\`
   - \`AWS_SECRET_ACCESS_KEY\`
   - \`AWS_SESSION_TOKEN\` *(Este cambia por completo cada sesión, ¡no lo dejes fuera!)*

¡Mucho éxito con el pipeline! Escríbeme si tienes más consultas.`;
  }
  
  if (msgLower.includes("eks") || msgLower.includes("kubectl") || msgLower.includes("namespace") || msgLower.includes("pod")) {
    return `### ☸️ Profe DevOps: Despliegue en Kubernetes EKS

¡Excelente pregunta sobre EKS! Una vez que tu pipeline de GitHub Actions se ejecuta con éxito, los recursos en Kubernetes se configuran mediante archivos de manifiesto YAML (ej. \`deployment.yml\` y \`service.yml\`).

**Comandos clave de verificación:**
* **Cambiar contexto o verificar Nodos:**
  \`\`\`bash
  aws eks update-kubeconfig --region us-east-1 --name tienda-perritos-eks
  \`\`\`
* **Consultar tus Pods de la tienda en el Namespace correspondiente:**
  \`\`\`bash
  kubectl get pods -n tienda
  # O bien para detallar estados:
  kubectl describe pods -n tienda
  \`\`\`
* **Verificar el servicio y obtener la URL (External IP) del LoadBalancer:**
  \`\`\`bash
  kubectl get services -n tienda
  \`\`\`

*Ojo:* Si los pods quedan en estado \`ImagePullBackOff\` o \`ErrImagePull\`, asegúrate de que el nombre del repositorio de Amazon ECR en tu script YAML coincide perfectamente con tu URI de ECR (Amazon Elastic Container Registry).`;
  }

  if (msgLower.includes("workflow") || msgLower.includes("yaml") || msgLower.includes("deploy-eks")) {
    return `### 🐙 Profe DevOps: Explicando el archivo deploy-eks.yml

¡Hola, estimado! El archivo de Workflow de GitHub Actions debe alojarse rigurosamente en la ruta \`.github/workflows/deploy-eks.yml\`. 

Las cuatro etapas clave del pipeline desarrolladas en la Actividad 3.4 son:
1. **Build & Test (Opcional pero recomendado):** Configura Node.js, instala dependencias con \`npm install\` y empaqueta el frontend/backend.
2. **AWS Credentials Setup:** Configura las variables para interactuar con AWS Academy mediante la acción \`aws-actions/configure-aws-credentials@v1\`.
3. **Docker Build & Push:** Construye la imagen de Docker usando el \`Dockerfile\` de cada módulo (frontend/backend) y lo sube al registro privado/público de **Amazon ECR**.
4. **Deploy a EKS:** Utiliza la herramienta \`kubectl\` instalada en la máquina virtual de GitHub runner para aplicar los manifiestos en el clúster remoto:
   \`\`\`yaml
   - name: Deploy to Kubernetes cluster
     run: |
       kubectl apply -f k8s/namespace.yml
       kubectl apply -f k8s/
   \`\`\`

¿Tienes alguna duda de cómo se escribe alguna de estas secciones o necesitas que revisemos las fases?`;
  }

  return `### 👋 ¡Hola! Soy tu Mentor DevOps vuestro Profesor ISY1101

Estimado, estoy aquí para guiarte en el desarrollo de la **Actividad 3.4: "Construcción de un pipeline de despliegue automatizado con GitHub Actions y EKS"**.

Cuéntame qué paso de la guía estás revisando actualmente o dónde estás pegado:
1. **Módulo 1:** Inicialización del Repo y crear las carpetas (\`frontend\`, \`backend\`, \`db\`, \`k8s\`).
2. **Módulo 2:** Configuración de Secrets en GitHub con credenciales temporales de AWS Academy.
3. **Módulo 3:** Estructura o lógica del archivo YAML de GitHub Actions.
4. **Módulo 4:** Testeo del pipeline y monitoreo en EKS con \`kubectl\`.
5. **Módulo 5:** Lista de evidencias para el PPT.

¡Escribe tu pregunta con confianza y vamos por ese 7! 🚀`;
}

// Serve static assets or mount Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve build from dist folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[DUOC-DevOps] Servidor en puerto ${PORT}`);
  });
}

startServer();
