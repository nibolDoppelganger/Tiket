import { ref, onMounted, onUnmounted, nextTick } from 'vue';

/**
 * Composable for ApexCharts integration.
 * Provides chart initialization and reactive update capabilities.
 */
export function useChart(containerId, chartOptions = {}) {
  const chartInstance = ref(null);
  const isReady = ref(false);

  const defaultTheme = {
    chart: {
      background: 'transparent',
      fontFamily: 'Inter, system-ui, sans-serif',
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 600,
      },
    },
    theme: {
      mode: 'dark',
    },
    colors: ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'],
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth' },
    legend: {
      labels: { colors: '#94a3b8' },
    },
    tooltip: {
      theme: 'dark',
      style: {
        fontSize: '12px',
      },
    },
    grid: {
      borderColor: 'rgba(255,255,255,0.05)',
    },
    xaxis: {
      labels: { style: { colors: '#94a3b8' } },
    },
    yaxis: {
      labels: { style: { colors: '#94a3b8' } },
    },
  };

  let ApexCharts = null;

  const initChart = async (type, series, options = {}) => {
    await nextTick();

    const container = document.getElementById(containerId);
    if (!container) return;

    // Dynamically import ApexCharts
    if (!ApexCharts) {
      const apex = await import('apexcharts');
      ApexCharts = apex.default;
    }

    // Destroy previous instance if exists
    if (chartInstance.value) {
      chartInstance.value.destroy();
    }

    const mergedOptions = {
      ...defaultTheme,
      chart: {
        ...defaultTheme.chart,
        type,
        height: options.height || 280,
        parentHeightOffset: 0,
      },
      series,
      ...options,
    };

    chartInstance.value = new ApexCharts(container, mergedOptions);
    await chartInstance.value.render();
    isReady.value = true;
  };

  const updateChart = async (newSeries, newOptions = {}) => {
    if (chartInstance.value) {
      await chartInstance.value.updateSeries(newSeries);
      if (Object.keys(newOptions).length > 0) {
        await chartInstance.value.updateOptions(newOptions);
      }
    }
  };

  const destroyChart = () => {
    if (chartInstance.value) {
      chartInstance.value.destroy();
      chartInstance.value = null;
      isReady.value = false;
    }
  };

  onUnmounted(() => {
    destroyChart();
  });

  return {
    chartInstance,
    isReady,
    initChart,
    updateChart,
    destroyChart,
  };
}
