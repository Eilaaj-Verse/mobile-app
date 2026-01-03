import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { LineChart } from "react-native-chart-kit";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import SkeletonBlock from "@/components/skeleton/SkeletonBlock";
import HealthHeader from "@/components/navigation/HealthHeader";

const BloodPressureGraph = () => {
  const showSkeleton = useScreenSkeleton();
  if (showSkeleton) {
    return (
      <View style={styles.container}>
        <HealthHeader title="Blood Pressure" className="mb-4 pt-2" />
        <SkeletonBlock className="h-[300px] w-full rounded-xl" />
        <View style={styles.legend}>
          <SkeletonBlock className="h-4 w-32 rounded-md" />
          <SkeletonBlock className="h-4 w-32 rounded-md" />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <HealthHeader title="Blood Pressure" className="mb-4 pt-2" />
      {/* Graph Section */}
      <LineChart
        data={{
          labels: ["31, oct", "31, oct", "31, oct", "31, oct"],
          datasets: [
            {
              data: [60, 60, 60, 60],
              color: (opacity = 1) => `rgba(255, 0, 0, ${opacity})`,
            },
            {
              data: [40, 40, 40, 40],
              color: (opacity = 1) => `rgba(128, 0, 255, ${opacity})`,
            },
          ],
        }}
        width={Dimensions.get("window").width - 40} // Chart width
        height={300} // Chart height
        yAxisSuffix=""
        yAxisInterval={1} // Set intervals on Y-axis
        chartConfig={{
          backgroundColor: "#121212",
          backgroundGradientFrom: "#121212",
          backgroundGradientTo: "#121212",
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, // Gridline color
          labelColor: (opacity = 1) => `rgba(125, 125, 125, ${opacity})`, // Label color
          style: {
            borderRadius: 8,
          },
          propsForBackgroundLines: {
            stroke: "#2E2E3A", // Gridline color
            strokeDasharray: "", // Solid gridlines
          },
        }}
        bezier
        style={styles.graph}
      />

      {/* Legend Section */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <Text style={[styles.legendIcon, { color: "#FF0000" }]}>↑</Text>
          <Text style={styles.legendText}>Upper Pressure</Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={[styles.legendIcon, { color: "#8000FF" }]}>↓</Text>
          <Text style={styles.legendText}>Lower Pressure</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1E1E2D",
    padding: 20,
  },
  graph: {
    borderRadius: 8,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    marginTop: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendIcon: {
    fontSize: 16,
    marginRight: 5,
    fontWeight: "bold",
  },
  legendText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
});

export default BloodPressureGraph;
