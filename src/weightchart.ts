import { App } from 'obsidian';
import Chart from 'chart.js/auto';
const moment = require("moment") // is not optimized for ES6 module imports
import ChartDataLabels from 'chartjs-plugin-datalabels';
import 'chartjs-adapter-moment';
Chart.defaults.font.size = 18;
Chart.register(ChartDataLabels);

interface DataPoint {
  date: Date;
  weight: number;
}


function parseCsvFile(csvContent: string): DataPoint[] {
  const lines = csvContent.trim().split('\n');
  const headers = lines.shift()?.trim().split(',');
  if (!headers || headers.length < 2) {
    throw new Error('Invalid CSV file: missing headers or insufficient columns');
  }
  const dateIndex = 0
  const weightIndex = 1
  const dataPoints: DataPoint[] = [];
  for (const line of lines) {
    const values = line.trim().split(',');
    if (values.length !== headers.length) {
      throw new Error('Invalid CSV file: inconsistent column count');
    }
    const dateStr = values[dateIndex].trim();
    const weightStr = values[weightIndex].trim();
    if (!dateStr || !weightStr) {
      continue; // skip empty or invalid data
    }
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new Error(`Invalid CSV file: invalid date format: ${dateStr}`);
    }
    const weight = parseFloat(weightStr);
    if (isNaN(weight)) {
      throw new Error(`Invalid CSV file: invalid weight format: ${weightStr}`);
    }
    dataPoints.push({ date, weight });
  }
  return dataPoints;
}

const getCanvas = () => {
  const canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
  canvas.width = 100
  canvas.height = 100
  return canvas
};

const createChart = (timeSeries: {x: Date, y: number, label: string}[], graceX: number = 0) => {
  const canvas = getCanvas();

  return new Chart(canvas, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Gewicht',
        data: timeSeries,
        borderColor: '#2268FF',
        fill: false,
        pointBackgroundColor: '#2268FF', 
        pointRadius: 5,
      }],
    },
    options: {
      plugins: {
        datalabels: {
          anchor: 'start',
          clip: true,
          align: 'top',
          offset: 15,
          font: {
            weight: 'bold',
            size: 14,
          },
          formatter: function(value, context: any) {
            return value.label;
          }
        }
      },
      scales: {
        x: {
          type: 'time',
          max: graceX > 0 ? moment().add(graceX, 'days').valueOf() : moment(),
          time: {
            unit: 'day',
            displayFormats: {
              day: 'DD.MM'
            },
          },
          title: {
            display: true,
            text: 'Datum'
          }
        },
        y: {
          grace: '5%',
          title: {
            display: true,
            text: 'Gewicht (kg)'
          }
        }
      },
    },
  });
}

const datapointToChartJSPoint = (dp: DataPoint) => {
  return { x: dp.date, y: dp.weight, label: dp.weight.toFixed(1) };
}

export async function createAlltimeWeightChartUrl(app: App, csvFilePath: string): Promise<string> {
  const csvContent = await app.vault.adapter.read(csvFilePath);
  const dataPoints: DataPoint[] = parseCsvFile(csvContent);
  const chartData = avgByWeek(dataPoints).map(datapointToChartJSPoint)
  const chart = createChart(chartData, 10);
  const result = await delayedResult(() => chart.toBase64Image(undefined, 1), 1000);
  return result;
}

export async function createCurrentWeekWeightChartUrl(app: App, csvFilePath: string): Promise<string> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate((new Date()).getDate() - 7);
  const csvContent = await app.vault.adapter.read(csvFilePath);
  const dataPoints: DataPoint[] = parseCsvFile(csvContent);
  const chartData = dataPoints
                      .filter(dp => dp.date >= sevenDaysAgo)
                      .map(datapointToChartJSPoint)
  const chart = createChart(chartData);
  const result = await delayedResult(() => chart.toBase64Image(undefined, 1), 1000);
  return result;
}



async function delayedResult<T>(cb: () => T, delay: number): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(cb());
    }, delay);
  });
}

function avgByWeek(data: DataPoint[]): DataPoint[] {
  const groupedData: { [weekNumber: string]: { totalWeight: number; count: number } } = {};

  // Group the data by calendar week and calculate total weight and count
  for (const point of data) {
    const weekNumber = moment(point.date).isoWeek().toString();
    if (!groupedData[weekNumber]) {
      groupedData[weekNumber] = { totalWeight: 0, count: 0 };
    }
    groupedData[weekNumber].totalWeight += point.weight;
    groupedData[weekNumber].count++;
  }

  // Calculate average weight for each calendar week
  const result: DataPoint[] = [];
  for (const weekNumber in groupedData) {
    const { totalWeight, count } = groupedData[weekNumber];
    const averageWeight = totalWeight / count;
    const dataPoint: DataPoint = {
      date: moment().isoWeek(Number(weekNumber)).toDate(),
      weight: averageWeight,
    };
    result.push(dataPoint);
  }

  return result;
}









