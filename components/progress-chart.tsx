import React from "react";
import { Dimensions } from "react-native";
import { ProgressChart } from "react-native-chart-kit";

const ProgressCharts = ({ data }: { data: any }) => {
  let bmi = Number(data) / 100;

  return (
    <ProgressChart
      data={[bmi]}
      width={Dimensions.get("window").width - 70}
      height={220}
      strokeWidth={10}
      radius={62}
      chartConfig={{
        backgroundColor: "#111827",
        backgroundGradientFrom: "#111827",
        backgroundGradientTo: "#111827",
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(31, 220, 199, ${opacity})`,
        labelColor: () => "#fff",
      }}
        hideLegend={false}
    />
  );
};

export default ProgressCharts;