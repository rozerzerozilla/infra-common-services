export interface MonitorLog {
  serviceName?: string;
  method: string;
  url: string;
  statusCode?: number;
  duration: number;
  timestamp: string;
  requestBody?: any;
  responseBody?: any;
  error?: string;
  headers?: Record<string, any>;
}

export interface MonitorModuleOptions {
  /**
   * Whether monitoring/logging is enabled.
   * Default: true
   */
  enabled?: boolean;

  /**
   * Optional Loki endpoint URL.
   * If provided, logs will be sent via HTTP POST.
   */
  lokiUrl?: string;

  /**
   * Optional Kafka topic name for log streaming.
   * Requires `kafkaClient` to be configured in the app.
   */
  kafkaTopic?: string;

  /**
   * Service name — used to tag log entries.
   */
  serviceName?: string;

  /**
   * Maximum payload size (in KB) before truncating logs.
   * Helps avoid bloated entries.
   */
  maxPayloadSizeKb?: number;

  /**
   * Optional custom log handler.
   * This function runs whenever a log is captured.
   * You can use this to save logs to DB or perform custom logic.
   */
  onLog?: (data: MonitorLog) => Promise<void> | void;

  /**
   * Whether to log only failed responses (status >= 400)
   */
  logOnlyErrors?: boolean;

  /**
   * Optional masking for sensitive fields in request/response.
   */
  maskFields?: string[];
}
