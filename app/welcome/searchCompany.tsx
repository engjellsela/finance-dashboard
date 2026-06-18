import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY;

type CompanyProfile = {
  name?: string;
  ticker?: string;
  logo?: string;
  exchange?: string;
};

type StockInfo = {
  c?: string;
  h?: string;
  l?: string;
};

type MetricsInfo = {
  yearToDatePriceReturnDaily?: number;
  "52WeekPriceReturnDaily"?: number;
  "13WeekPriceReturnDaily"?: number;
  "5DayPriceReturnDaily"?: number;
};

type StockAdvise = {
  strongBuy: number;
  strongSell: number;
  buy: number;
  sell: number;
  hold: number;
  period: string;
};

export function SearchCompany({symbol}: {symbol: string}) {
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [stockInfo, setStockInfo] = useState<StockInfo | null>(null);
  const [metrics, setMetrics] = useState<MetricsInfo | null>(null);
  const [stockAdvise, setStockAdvise] = useState<StockAdvise[]>([]);
  const [loaded, setLoaded] = useState(false);

  const returnColor = (value?: number) => {
    if (!value) return "text-black";
    return value > 0 ? "text-green-600" : "text-red-600";
  };

  useEffect(() => {
    if (!symbol) return;

    const fetchData = async () => {
      try {
        const [ companyProfile, companyStock, companyMetric, companyRecommendation] = await Promise.all([
          fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=${API_KEY}`),
          fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`),
          fetch(`https://finnhub.io/api/v1/stock/metric?symbol=${symbol}&metric=all&token=${API_KEY}`),
          fetch(`https://finnhub.io/api/v1/stock/recommendation?symbol=${symbol}&token=${API_KEY}`),
        ]);

        const [ profile, stock, metrics, recommendations] = await Promise.all([
          companyProfile.json(),
          companyStock.json(),
          companyMetric.json(),
          companyRecommendation.json()
        ]);

        setCompanyProfile(profile);
        setStockInfo(stock);
        setMetrics(metrics.metric);
        setStockAdvise(recommendations);
        setLoaded(true);
      } catch (err) {
        console.log('error loading stock');
      }
    };

    fetchData();
  }, [symbol])

  return (
    <div className="container mx-auto my-5">
      {loaded === true && companyProfile ? <div>

        <div className="p-2">
          <img src={companyProfile?.logo} height={50} width={50} />
          <p className="text-xl font-semibold">{companyProfile?.name} ( {companyProfile?.ticker} )</p>
          <br />
          <p className="text-xl font-semibold">${stockInfo?.c}</p>
          <p className="text-sm">Exchange: {companyProfile?.exchange}</p>
        </div>

        <div className="bg-white border p-2 my-5">
          <p>Day High <span className="ml-10 text-lg font-semibold">${stockInfo?.h}</span></p>
          <p>Day Low <span className="ml-11 text-lg font-semibold">${stockInfo?.l}</span></p>
        </div>

        <div className="flex flex-col md:flex-row justify-between">
          <div className="bg-white border md:px-20 py-5 my-5">
            <p className="font-medium">5 Day Return</p>  
            <p className={`text-lg font-semibold ${returnColor(metrics?.["5DayPriceReturnDaily"])}`}>{metrics?.["5DayPriceReturnDaily"]?.toFixed(2)}%</p>
          </div>
          <div className="bg-white border md:px-20 py-5 my-5">
              <p className="font-medium">13 Weeks Return</p>
              <p className={`text-lg font-semibold ${returnColor(metrics?.["13WeekPriceReturnDaily"])}`}>{metrics?.["13WeekPriceReturnDaily"]?.toFixed(2)}%</p>
          </div>
          <div className="bg-white border md:px-20 py-5 my-5">
            <p className="font-medium">52 Weeks Return</p>
            <p className={`text-lg font-semibold ${returnColor(metrics?.["52WeekPriceReturnDaily"])}`}>{metrics?.["52WeekPriceReturnDaily"]?.toFixed(2)}%</p>
          </div>
          <div className="bg-white border md:px-20 py-5 my-5">
            <p className="font-medium">YTD Return</p>
            <p className={`text-lg font-semibold ${returnColor(metrics?.yearToDatePriceReturnDaily)}`}>{metrics?.yearToDatePriceReturnDaily?.toFixed(2)}%</p>
          </div>
        </div>

        <div className="my-5">
          <p className="text-lg font-semibold mb-2">Analyst Recommendations</p>
          <Table className="bg-white border">
            <TableHeader>
              <TableRow>
                <TableHead className="border-r">Date</TableHead>
                <TableHead className="border-r">Strong buy</TableHead>
                <TableHead className="border-r">Strong sell</TableHead>
                <TableHead className="border-r">Buy points</TableHead>
                <TableHead className="border-r">Sell points</TableHead>
                <TableHead>Hold points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockAdvise.map((stock: StockAdvise, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium border-r">{stock?.period}</TableCell>
                  <TableCell className="border-r">{stock?.strongBuy}</TableCell>
                  <TableCell className="border-r">{stock?.strongSell}</TableCell>
                  <TableCell className="border-r">{stock?.buy}</TableCell>
                  <TableCell className="border-r">{stock?.sell}</TableCell>
                  <TableCell>{stock?.hold}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div> : <p>no data yet</p>}
    </div>
  );
};