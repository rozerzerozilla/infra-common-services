import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { MonitorService } from "./monitor.service";
import { tap } from "rxjs";

@Injectable()
export class RequestResponseInterceptor implements NestInterceptor {
  constructor(private readonly monitorService: MonitorService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const start = Date.now();

    return next.handle().pipe(
      tap((response) => {
        const duration = Date.now() - start;
        this.monitorService.log({
          method,
          url,
          requestBody: body,
          responseBody: response,
          duration,
          timestamp: new Date().toISOString(),
        });
      })
    );
  }
}
