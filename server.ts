import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import yf from 'yahoo-finance2';

// In v3, the default export is the class that must be instantiated.
// We use a robust check for the class constructor.
const YahooFinanceClass = (yf as any).default || yf;
const yahooFinance = new (YahooFinanceClass as any)();
console.log("DEBUG: yahooFinance instance created successfully");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/historical", async (req, res) => {
    try {
      const query = "AMZN";
      const { period1, period2 } = req.query;
      
      const p1 = period1 ? new Date(period1 as string) : new Date(new Date().setFullYear(new Date().getFullYear() - 1));
      const p2 = period2 ? new Date(period2 as string) : new Date();

      console.log(`Fetching historical data for ${query} from ${p1} to ${p2}`);
      const result = await yahooFinance.chart(query, {
        period1: p1,
        period2: p2,
        interval: '1d',
      });
      
      if (!result || !result.quotes) {
        console.warn(`No quotes returned for ${query}`);
        return res.json({ quotes: [] });
      }

      res.json(result);
    } catch (error: any) {
      console.error(`Error fetching historical data: ${error.message}`);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/fundamentals", async (req, res) => {
    try {
      console.log("Fetching fundamentals for AMZN");
      const result = await yahooFinance.quoteSummary('AMZN', {
        modules: [ 
          "summaryDetail", 
          "price", 
          "financialData", 
          "defaultKeyStatistics",
          "earnings"
        ]
      });
      res.json(result);
    } catch (error: any) {
      console.error(`Error fetching fundamentals: ${error.message}`);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/news", async (req, res) => {
    try {
      const result: any = await yahooFinance.search('Amazon AMZN Stock', {
        newsCount: 10
      });
      res.json(result.news || []);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Vite dev server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // Explicitly serve index.html for non-matched routes in dev
    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
