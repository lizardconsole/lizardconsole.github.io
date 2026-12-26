# Complete example

Orders live in `orders_service` (Postgres) and customers in `users_service` (Postgres). Stats and a trend come from one connection; revenue by country and recent orders join across both. A region filter is optional, and the dashboard opens on the last 30 days.

```json
{
  "version": 1,
  "name": "Orders overview",
  "refreshSeconds": null,
  "showDatetime": true,
  "datetimeDefault": {
    "from": "now-30d",
    "to": "now"
  },
  "tags": ["sales"],
  "variables": [
    {
      "name": "countries",
      "label": "Countries",
      "type": "multiselect",
      "values": [],
      "source": {
        "kind": "query",
        "target": "single",
        "connections": ["users_service"],
        "dialect": "postgres",
        "sql": "SELECT DISTINCT country FROM customers WHERE country IS NOT NULL ORDER BY 1"
      }
    }
  ],
  "panels": [
    {
      "title": "Orders",
      "connections": ["orders_service"],
      "x": 0,
      "y": 0,
      "w": 4,
      "h": 4,
      "spec": {
        "query": {
          "target": "single",
          "dialect": "postgres",
          "sql": "SELECT count(*) AS orders FROM orders WHERE created_at >= ${_from} AND created_at <= ${_to}"
        },
        "view": {
          "kind": "chart",
          "chartType": "stat",
          "yFields": ["orders"]
        }
      }
    },
    {
      "title": "Revenue",
      "connections": ["orders_service"],
      "x": 4,
      "y": 0,
      "w": 4,
      "h": 4,
      "spec": {
        "query": {
          "target": "single",
          "dialect": "postgres",
          "sql": "SELECT sum(total_cents) / 100.0 AS revenue FROM orders WHERE created_at >= ${_from} AND created_at <= ${_to}"
        },
        "view": {
          "kind": "chart",
          "chartType": "stat",
          "yFields": ["revenue"]
        }
      }
    },
    {
      "title": "Average order",
      "connections": ["orders_service"],
      "x": 8,
      "y": 0,
      "w": 4,
      "h": 4,
      "spec": {
        "query": {
          "target": "single",
          "dialect": "postgres",
          "sql": "SELECT round(avg(total_cents) / 100.0, 2) AS average FROM orders WHERE created_at >= ${_from} AND created_at <= ${_to}"
        },
        "view": {
          "kind": "chart",
          "chartType": "stat",
          "yFields": ["average"]
        }
      }
    },
    {
      "title": "Orders per day",
      "connections": ["orders_service"],
      "x": 0,
      "y": 4,
      "w": 6,
      "h": 8,
      "spec": {
        "query": {
          "target": "single",
          "dialect": "postgres",
          "sql": "SELECT date_trunc('day', created_at)::date AS day, count(*) AS orders FROM orders WHERE created_at >= ${_from} AND created_at <= ${_to} GROUP BY 1 ORDER BY 1"
        },
        "view": {
          "kind": "chart",
          "chartType": "line",
          "xField": "day",
          "yFields": ["orders"]
        },
        "cacheSeconds": 300
      }
    },
    {
      "title": "Revenue by country",
      "connections": ["orders_service", "users_service"],
      "x": 6,
      "y": 4,
      "w": 6,
      "h": 8,
      "spec": {
        "query": {
          "target": "federated",
          "dialect": "duckdb",
          "sql": "SELECT c.country, sum(o.total_cents) / 100.0 AS revenue FROM orders_service.public.orders o JOIN users_service.public.customers c ON c.id = o.customer_id WHERE o.created_at >= ${_from} AND o.created_at <= ${_to} [[ AND c.country IN (${countries | quote}) ]] GROUP BY 1 ORDER BY revenue DESC LIMIT 10"
        },
        "view": {
          "kind": "chart",
          "chartType": "bar",
          "xField": "country",
          "yFields": ["revenue"]
        }
      }
    },
    {
      "title": "Recent orders",
      "connections": ["orders_service", "users_service"],
      "x": 0,
      "y": 12,
      "w": 12,
      "h": 10,
      "spec": {
        "query": {
          "target": "federated",
          "dialect": "duckdb",
          "sql": "SELECT o.id AS order_id, c.name AS customer, c.country, o.total_cents / 100.0 AS total, o.created_at FROM orders_service.public.orders o JOIN users_service.public.customers c ON c.id = o.customer_id WHERE true [[ AND c.country IN (${countries | quote}) ]] ORDER BY o.created_at DESC LIMIT 50"
        },
        "view": {
          "kind": "table"
        }
      }
    }
  ]
}
```
