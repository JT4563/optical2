# Staff Portal Backend (Express + Prisma) - JS Scaffold

This repository is a **JavaScript** scaffold for the **Staff Portal** backend of an Optical Retail Management system.
It's intended as a developer-ready starter (not production hardened). It implements core Staff Portal features:
- ASKU-based Product management
- Manual barcode code generation (ASKU-first) and in-memory barcode rendering for thermal printing (60mm x 10mm)
- Transactional invoice creation with atomic stock decrement (no PDF or barcode images stored)
- In-memory PDF generation for invoices/prescriptions, short-lived upload to S3, and sending via WhatsApp (Twilio)
- Attendance, Loyalty, Slips, Appointments data models (Prisma schema included)

> **Note:** This project intentionally avoids storing generated PDF/barcode images — only ASKU and barcode `code` strings are persisted.

---

## Quick start

1. Install Node.js (>=16) and PostgreSQL.
2. Copy `.env.example` to `.env` and fill values (DATABASE_URL, S3, Twilio, PRINTER_INTERFACE).
3. Install dependencies:
   ```
   npm install
   ```
4. Generate Prisma client and migrate:
   ```
   npx prisma generate
   npx prisma migrate dev --name init
   ```
5. Run server:
   ```
   npm run dev
   ```
6. Server listens on `http://localhost:3000` by default.

---

## Key environment variables (.env)
See `.env.example` in repo. Important values:
- `DATABASE_URL` - PostgreSQL connection string
- `PRINTER_INTERFACE_TCP` - e.g. `tcp://192.168.0.100:9100` for thermal printer
- `AWS_*` and `S3_BUCKET` - used to upload temporary PDFs (short-lived)
- `TWILIO_*` - Twilio credentials for WhatsApp sending

---

## Prisma schema
`prisma/schema.prisma` is included. It contains models for:
- User, Shop, Product (with `asku`), Barcode, Inventory, StockMovement,
  Invoice & InvoiceItem, Patient & Loyalty, Appointment, Slip, Attendance, AuditLog.

---

## Endpoints (for frontend integration)

Base path: `/api/v1`

### Authentication (not implemented fully in scaffold)
These are placeholders — integrate your auth system (JWT/Session) and protect routes.

### Products
- `POST /api/v1/products`
  - Create a product.
  - Body example:
    ```json
    {
      "sku": "PROD001",
      "asku": "ASKU-1001",
      "name": "Ray-Ban Wayfarer",
      "companyId": "companyId",
      "categoryId": "categoryId",
      "defaultPrice": "1299.00"
    }
    ```
  - Response: created product object.

- `GET /api/v1/products/:id`
  - Fetch product by ID, includes `asku`.

### Barcode
- `POST /api/v1/barcode/generate`
  - Create or retrieve a barcode code for a product.
  - Body:
    ```json
    { "productId": "<product-id>", "format": "CODE128" }
    ```
  - Response:
    ```json
    { "code": "ASKU-..." }
    ```
  - Notes: This stores only the barcode string in DB. Use this code to print or scan.

- `POST /api/v1/barcode/print`
  - Print a 60mm x 10mm label to the configured thermal printer.
  - Body:
    ```json
    { "productId": "<product-id>", "format": "CODE128", "printerInterface": "tcp://192.168.0.100:9100" }
    ```
  - Response: `{ ok: true, code }` or an error.
  - Notes: Printer interface may be stored per shop (extend Shop model) or passed per request.

### Inventory (basic ideas; scaffold includes Inventory model)
- `GET /api/v1/inventory/:shopId` — list inventory items for shop
- `POST /api/v1/inventory/stock-in` — add stock (scan barcode or manual)
  - Body example:
    ```json
    { "shopId": "shopId", "asku": "ASKU-1001", "qty": 10, "unitPrice": "450.00", "createdBy": "<userId>" }
    ```

- `POST /api/v1/inventory/stock-out` — used by invoice flow (see invoices)

### Invoices
- `POST /api/v1/invoices`
  - Create an invoice and decrement stock atomically (transaction).
  - Body:
    ```json
    {
      "shopId": "<shopId>",
      "createdBy": "<userId>",
      "customerName": "Rahul",
      "customerPhone": "+919000000000",
      "items": [
        { "asku": "ASKU-1001", "qty": 1, "rate": "1299.00" },
        { "asku": "ASKU-1002", "qty": 2, "rate": "499.00" }
      ]
    }
    ```
  - Response: created invoice object (with `invoiceNo`, `subtotal`, `gst`, `total`, items).

- `POST /api/v1/invoices/:id/send-whatsapp`
  - Generate invoice PDF in-memory, upload temporarily to S3 and send via Twilio WhatsApp.
  - Body:
    ```json
    { "phone": "+919000000000" }
    ```
  - Response: `{ ok: true, result }` where `result` contains Twilio response.

Notes:
- PDFs and barcode images are not persisted by design. Only ASKU and barcode `code` are stored.

### Slips (Custom Orders)
- `POST /api/v1/slips`
  - Create custom order slip (downloadable PDF via front-end using suspended flow or backend worker).
  - Body example:
    ```json
    { "shopId": "<shopId>", "createdBy": "<userId>", "customerName": "Name", "details": "Custom frame order details" }
    ```

### Appointments
- `POST /api/v1/appointments`
  - Book appointment for a patient. If patient not present, backend creates patient record.
  - Body example:
    ```json
    { "shopId": "<shopId>", "patientPhone": "+919000000000", "name": "Patient Name", "scheduledAt": "2025-09-01T10:30:00.000Z", "createdBy": "<userId>" }
    ```

### Attendance
- `POST /api/v1/attendance/checkin` — record staff check-in
- `POST /api/v1/attendance/checkout` — record check-out

### WhatsApp Sending
The backend uploads the generated PDF to S3 as a temporary object and creates a presigned GET URL valid for a short period (default in scaffold: 600 seconds). The URL is then sent via Twilio WhatsApp `mediaUrl`.

---

## Notes for Frontend Developers

- For barcode printing:
  - Use `barcode/generate` to ensure a barcode code exists for a product.
  - Then call `barcode/print` to physically print the label on the configured thermal printer. Pass `printerInterface` if shop has specific IP/USB interface.

- For scanning:
  - If scanning returns a code, the frontend should call `GET /api/v1/products?asku=<code>` or `GET /api/v1/products/:asku` (implement this route) to fetch product details.

- Invoice flow:
  1. Frontend builds invoice payload with items using product `asku`.
  2. POST to `/api/v1/invoices`.
  3. After invoice creation, frontend may call `/api/v1/invoices/:id/send-whatsapp` to message the customer.

- Error handling:
  - Stock conflicts return 4xx errors (e.g., insufficient stock). Frontend should gracefully show these.

---

## Extending & TODO (recommended)
- Implement full authentication (JWT + refresh tokens) and protect endpoints.
- Add RBAC middlewares to restrict endpoints by role.
- Store per-shop `printerInterface` in Shop model and add admin endpoint to manage it.
- Replace random invoice sequence with atomic per-shop counter table to avoid collisions.
- Add background worker (BullMQ + Redis) for PDF generation and WhatsApp sending to avoid blocking API response.
- Add unit & integration tests.
- Add logging/monitoring (Sentry + Prometheus).

---

## Files & structure
See `src/` folder for controllers, services, Prisma client, and utils.

---

If you'd like, I can:
- add missing GET endpoints for product lookup by `asku`,
- convert the Twilio code to SMS fallback if WhatsApp fails,
- or generate a Postman collection for these endpoints.
