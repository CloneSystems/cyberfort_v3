// URL constants for API endpoints

// Environment detection
const isProduction = import.meta.env.PROD;
const isDevelopment = import.meta.env.DEV;

// Base configuration
const config = {
  development: {
    baseUrl: 'http://localhost',
    ports: {
      backend: 8000,
      zap: 8010,
      nmap: 8011,
      osv: 8012,
      semgrep: 8013,
      ollama: 11434
    }
  },
  production: {
    baseUrl: 'http://213.207.153.217',
    ports: {
      backend: 8000,
      zap: 8010,
      nmap: 8011,
      osv: 8012,
      semgrep: 8013,
      ollama: 11434
    }
  }
};

// Get current environment config
const currentConfig = isProduction ? config.production : config.development;

// Backend REST API URL
export const cyberfort_back_end_rest_api = `${currentConfig.baseUrl}:${currentConfig.ports.backend}`;

// Nmap REST API wrapper URL
export const nmap_rest_api_wrapper = `${currentConfig.baseUrl}:${currentConfig.ports.nmap}`;

// ZAP REST API wrapper URL
export const zap_rest_api_wrapper = `${currentConfig.baseUrl}:${currentConfig.ports.zap}`;

// Semgrep REST API wrapper URL
export const semgrep_rest_api_wrapper = `${currentConfig.baseUrl}:${currentConfig.ports.semgrep}`;

// OSV REST API wrapper URL
export const osv_rest_api_wrapper = `${currentConfig.baseUrl}:${currentConfig.ports.osv}`;

// Ollama LLM API URL
export const ollama_llm_api = `${currentConfig.baseUrl}:${currentConfig.ports.ollama}/api/generate`;


//Extra constants
export const llm_name = 'mistral:7b';
