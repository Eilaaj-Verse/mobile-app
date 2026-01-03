import React, { useMemo } from "react";
import { Dimensions, ScrollView, View } from "react-native";
import { LineChart } from "react-native-chart-kit";

const Chart = ({ details }:{details:any}) => {
  const safeDetails = useMemo(() => (Array.isArray(details) ? details : []), [details]);

  const { chartData, chartWidth } = useMemo(() => {
    const formatLabel = (item: any) => {
      return (
        item?.timeLabel ??
        item?.dateLabel ??
        item?.whenLabel ??
        (item?.selectedTime ? String(item.selectedTime) : "")
      );
    };

    
    const width = Math.max(
      Dimensions.get("window").width - 40,
      safeDetails.length * 70
    );

  
    const labels = safeDetails.map(formatLabel).filter(Boolean);
    const values = safeDetails.map(item => {
      const value = parseFloat(
        item?.weight ||
        item?.haemoglobin ||
        item?.bloodSaturation ||
        item?.bodyTemperature ||
        item?.sugarLevel ||
        item?.upperPressure || 
        0 
      );
      return isNaN(value) ? 0 : value;
    });

    return {
      chartData: {
        labels,
        datasets: [{
          data: values
        }]
      },
      chartWidth: width
    };
  }, [safeDetails]);

  if (safeDetails.length === 0) {
    return null;
  }

  try {
    return (
      <View style={{ height: 250 }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ height: 220 }}
        >
          <LineChart
            bezier
            withInnerLines={false}
            withOuterLines={false}
            fromZero={true}
            data={chartData}
            width={chartWidth}
            height={200}
            yAxisInterval={1}
            chartConfig={{
              backgroundColor: "#111827",
              backgroundGradientFrom: "#111827",
              backgroundGradientTo: "#111827",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(31, 220, 199, ${opacity})`,
              labelColor: () => "#fff",
              propsForDots: {
                r: "4",
                strokeWidth: "2",
                stroke: "#1FDCC7"
              }
            }}
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </ScrollView>
      </View>
    );
  } catch (error) {
    console.log("Chart render error:", error);
    return null;
  }
};

export default React.memo(Chart);
