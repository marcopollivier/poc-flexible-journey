# ---------- build stage ----------
FROM golang:1.23-alpine AS builder

WORKDIR /app
COPY go.mod .
COPY main.go .
RUN go build -o billing-calendar .

# ---------- runtime stage ----------
FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /root/
COPY --from=builder /app/billing-calendar .

EXPOSE 8081

CMD ["./billing-calendar"]
