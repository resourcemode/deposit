import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { Logger, ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger("Bootstrap");

  const enableSwagger =
    process.env.NODE_ENV !== "production" || process.env.ENABLE_SWAGGER === "true";

  // OWASP A05: Security Misconfiguration — HTTP headers (CSP relaxed when Swagger UI is served)
  app.use(
    helmet({
      contentSecurityPolicy: enableSwagger ? false : undefined,
    }),
  );

  // OWASP A03/A08: reduce injection / integrity issues from unexpected request fields
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  if (enableSwagger) {
    const config = new DocumentBuilder()
      .setTitle("Time Deposit System API")
      .setDescription(
        "RESTful API for managing time deposits with interest calculations based on plan types",
      )
      .setVersion("1.0")
      .addTag("time-deposits", "Time deposit management endpoints")
      .setContact(
        "Time Deposit System",
        "https://github.com/resourcemode/deposit",
        "support@timedeposit.com",
      )
      .setLicense("MIT", "https://opensource.org/licenses/MIT")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api", app, document, {
      customSiteTitle: "Time Deposit API Documentation",
      customCss: ".swagger-ui .topbar { display: none }",
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
      },
    });
    logger.log("Swagger UI enabled at /api");
  } else {
    logger.log("Swagger UI disabled (production; set ENABLE_SWAGGER=true to enable)");
  }

  const port = Number.parseInt(process.env.PORT || "3000", 10);
  await app.listen(port);
  logger.log(`Application is running on: http://localhost:${port}`);
  if (enableSwagger) {
    logger.log(`Swagger documentation: http://localhost:${port}/api`);
  }
}
bootstrap();
