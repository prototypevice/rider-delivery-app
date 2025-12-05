import React, { useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { CameraView, Camera, useCameraPermissions } from "expo-camera";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// ============================================
// DELIVERY STATUS ENUM
// ============================================
const DeliveryStatus = {
  PENDING: "Pending",
  EN_ROUTE: "En Route",
  ARRIVED: "Arrived",
  COMPLETED: "Completed",
};

// ============================================
// MOCK DELIVERY DATA
// ============================================
const MOCK_DELIVERIES = [
  {
    id: 1,
    orderNumber: "ORD-2025-0145",
    customerName: "Maria Santos",
    address: "123 Mabini St, Quezon City",
    codAmount: 350,
    status: DeliveryStatus.PENDING,
  },
  {
    id: 2,
    orderNumber: "ORD-2025-0062",
    customerName: "Juan Dela Cruz",
    address: "456 Rizal Ave, Manila",
    codAmount: 120,
    status: DeliveryStatus.EN_ROUTE,
  },
  {
    id: 3,
    orderNumber: "ORD-2025-0089",
    customerName: "Ana Garcia",
    address: "789 EDSA, Makati",
    codAmount: 0,
    status: DeliveryStatus.ARRIVED,
  },
  {
    id: 4,
    orderNumber: "ORD-2025-0156",
    customerName: "Carlos Rodriguez",
    address: "234 Paseo de Roxas, Makati",
    codAmount: 850,
    status: DeliveryStatus.COMPLETED,
  },
  {
    id: 5,
    orderNumber: "ORD-2025-0123",
    customerName: "Rosa Mendoza",
    address: "567 Taguig Ave, Taguig",
    codAmount: 500,
    status: DeliveryStatus.PENDING,
  },
  {
    id: 6,
    orderNumber: "ORD-2025-0198",
    customerName: "Miguel Santos",
    address: "890 Ortigas Ave, Pasig",
    codAmount: 200,
    status: DeliveryStatus.EN_ROUTE,
  },
];

// ============================================
// MAIN DASHBOARD COMPONENT
// ============================================
export default function Dashboard() {
  const [deliveries, setDeliveries] = useState(MOCK_DELIVERIES);
  const [showScanner, setShowScanner] = useState(false);
  const nextIdRef = useRef(Math.max(...MOCK_DELIVERIES.map(d => d.id)) + 1);

  // Add new scanned delivery to queue
  const handleAddDelivery = (packageData) => {
    const newDelivery = {
      id: nextIdRef.current++,
      orderNumber: packageData.orderNumber,
      customerName: packageData.customerName,
      address: packageData.address,
      codAmount: packageData.codAmount,
      status: DeliveryStatus.PENDING,
    };
    
    setDeliveries([...deliveries, newDelivery]);
    setShowScanner(false);
    
    // Show success message
    Alert.alert(
      "Package Scanned ✓",
      `${packageData.orderNumber}\n${packageData.customerName}`,
      [{ text: "OK", onPress: () => {} }],
      { cancelable: true }
    );
  };

  // Get status color based on delivery status
  const getStatusColor = (status) => {
    switch (status) {
      case DeliveryStatus.PENDING:
        return "#F59E0B"; // Amber
      case DeliveryStatus.EN_ROUTE:
        return "#3B82F6"; // Blue
      case DeliveryStatus.ARRIVED:
        return "#8B5CF6"; // Purple
      case DeliveryStatus.COMPLETED:
        return "#10B981"; // Green
      default:
        return "#6B7280"; // Gray
    }
  };

  // Handle start delivery button press
  const handleStartDelivery = (delivery) => {
    Alert.alert(
      "Delivery Started",
      `Started delivery for ${delivery.customerName}\nOrder: ${delivery.orderNumber}`
    );
    
    // Update delivery status
    const updatedDeliveries = deliveries.map((d) =>
      d.id === delivery.id
        ? { ...d, status: DeliveryStatus.EN_ROUTE }
        : d
    );
    setDeliveries(updatedDeliveries);
  };

  // Calculate statistics
  const completedCount = deliveries.filter(
    (d) => d.status === DeliveryStatus.COMPLETED
  ).length;
  const totalDeliveries = deliveries.length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Deliveries</Text>
          <Text style={styles.headerSubtitle}>
            Quick actions optimized for one-hand use
          </Text>
        </View>
        <View style={styles.statsBox}>
          <Text style={styles.statsText}>
            {completedCount}/{totalDeliveries}
          </Text>
        </View>
      </View>

      {/* Map Placeholder */}
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapPlaceholderText}>🗺️</Text>
        <Text style={styles.mapPlaceholderLabel}>Route Map</Text>
      </View>

      {/* Delivery Queue ScrollView */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      >
        <View style={styles.deliveriesContainer}>
          {deliveries.map((delivery) => (
            <DeliveryCard
              key={delivery.id}
              delivery={delivery}
              statusColor={getStatusColor(delivery.status)}
              onStartDelivery={handleStartDelivery}
            />
          ))}
          {/* Bottom spacing */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Scan Package Button - One Hand Friendly */}
      <View style={styles.scanButtonContainer}>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => setShowScanner(true)}
        >
          <Text style={styles.scanButtonIcon}>📱</Text>
          <Text style={styles.scanButtonText}>Scan Package</Text>
        </TouchableOpacity>
      </View>

      {/* Scanner Modal */}
      <PackageScanner
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onPackageScanned={handleAddDelivery}
      />
    </SafeAreaView>
  );
}

// ============================================
// PACKAGE SCANNER COMPONENT
// ============================================
function PackageScanner({ visible, onClose, onPackageScanned }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const scannerRef = useRef(null);

  // Request camera permissions on mount
  React.useEffect(() => {
    requestCameraPermission();
  }, [visible]);

  // Log camera state changes
  React.useEffect(() => {
    if (visible && hasPermission) {
      console.log("📷 Camera view is now visible and has permission");
    }
  }, [visible, hasPermission]);

  const requestCameraPermission = async () => {
    try {
      // Request camera permission using the Camera API
      const { status } = await Camera.requestCameraPermissionsAsync();
      console.log("Camera permission status:", status);
      setHasPermission(status === "granted");
    } catch (err) {
      console.log("Permission error:", err);
      setHasPermission(false);
    }
  };

  // Parse mock QR data format: "ORD-XXXX-XXXX|CustomerName|Address|CODAmount"
  const parseQRData = (data) => {
    try {
      console.log("Raw QR data received:", data);
      const parts = data.trim().split("|");
      console.log("Parsed parts:", parts);
      
      if (parts.length >= 4) {
        const parsed = {
          orderNumber: parts[0].trim(),
          customerName: parts[1].trim(),
          address: parts[2].trim(),
          codAmount: parseInt(parts[3].trim()) || 0,
        };
        console.log("Successfully parsed QR data:", parsed);
        return parsed;
      }
      
      // Fallback: assume it's just an order number
      console.log("Not enough parts in QR data, using fallback");
      return {
        orderNumber: data,
        customerName: "Scanned Customer",
        address: "Scanned Address",
        codAmount: 0,
      };
    } catch (err) {
      console.log("Parse error:", err);
      return null;
    }
  };

  const handleBarCodeScanned = (event) => {
    console.log("=== QR CODE SCANNED ===");
    console.log("Event:", event);
    
    // BarCodeScanner returns event with { type, data } format
    const { type, data } = event;
    console.log("Raw Data:", data);
    console.log("Type:", type);
    
    if (scanned) {
      console.log("Already scanned, preventing duplicate");
      return;
    }
    
    setScanned(true);
    console.log("Scan state set to true");
    
    const packageData = parseQRData(data);
    console.log("Parsed package data:", packageData);
    
    if (packageData) {
      console.log("Package data valid, calling onPackageScanned");
      onPackageScanned(packageData);
      // Reset scanner after successful scan
      setTimeout(() => {
        console.log("Resetting scanned state after 2 seconds");
        setScanned(false);
      }, 2000);
    } else {
      console.log("Invalid package data");
      Alert.alert("Error", "Invalid QR code format");
      // Allow retry after error
      setTimeout(() => {
        console.log("Resetting scanned state after error");
        setScanned(false);
      }, 1500);
    }
  };

  const handleManualScan = () => {
    if (!manualInput.trim()) {
      Alert.alert("Error", "Please enter package data");
      return;
    }
    const packageData = parseQRData(manualInput);
    if (packageData) {
      setManualInput("");
      setShowManualEntry(false);
      onPackageScanned(packageData);
    } else {
      Alert.alert("Error", "Invalid package data format");
    }
  };

  // Test button with mock data
  const handleTestScan = () => {
    const mockQRData = "ORD-2025-0999|Test Customer|999 Test St, Manila|450";
    const packageData = parseQRData(mockQRData);
    if (packageData) {
      onPackageScanned(packageData);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.scannerContainer}>
        {/* Header */}
        <View style={styles.scannerHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.scannerCloseButton}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.scannerTitle}>Scan Package</Text>
          <View style={{ width: 30 }} />
        </View>

        {/* Camera View or Manual Entry - Toggle Between Them */}
        {showManualEntry ? (
          // Manual Entry View (replaces camera when active)
          <KeyboardAvoidingView
            style={styles.cameraContainer}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <ScrollView
              contentContainerStyle={styles.manualEntryFullContainer}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.manualEntryContent}>
                <Text style={styles.manualEntryLabel}>Manual Entry</Text>
                <Text style={styles.manualEntryHint}>
                  Format: ORD-2025-XXXX|Name|Address|Amount
                </Text>
                <TextInput
                  style={styles.manualInput}
                  placeholder="Enter QR data or test code"
                  placeholderTextColor="#9CA3AF"
                  value={manualInput}
                  onChangeText={setManualInput}
                  multiline
                  numberOfLines={4}
                />
                <TouchableOpacity
                  style={styles.manualSubmitButton}
                  onPress={handleManualScan}
                >
                  <Text style={styles.manualSubmitText}>Submit</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        ) : (
          // QR Code Scanner View (shown when manual entry is not active)
          <>
            {hasPermission ? (
              <View style={styles.cameraContainer}>
                <CameraView
                  style={styles.camera}
                  onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                  barcodeScannerSettings={{
                    barcodeTypes: ["qr"],
                  }}
                />
                <View style={styles.scanningFrame}>
                  <Text style={styles.scanningHint}>Position QR code in frame</Text>
                </View>
              </View>
            ) : (
              <View style={styles.permissionContainer}>
                <Text style={styles.permissionText}>
                  {hasPermission === null
                    ? "Requesting camera permission..."
                    : "Camera permission denied. Please enable it in settings."}
                </Text>
                {hasPermission === false && (
                  <TouchableOpacity
                    style={styles.permissionRetryButton}
                    onPress={requestCameraPermission}
                  >
                    <Text style={styles.permissionRetryButtonText}>Try Again</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </>
        )}

        {/* Action Buttons - One Hand Friendly */}
        <View style={styles.scannerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowManualEntry(!showManualEntry)}
          >
            <Text style={styles.actionButtonText}>
              {showManualEntry ? "Close Entry" : "Manual Entry"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.testButton]}
            onPress={handleTestScan}
          >
            <Text style={styles.actionButtonText}>📋 Test Scan</Text>
          </TouchableOpacity>

          {scanned && (
            <TouchableOpacity
              style={[styles.actionButton, styles.resetButton]}
              onPress={() => setScanned(false)}
            >
              <Text style={styles.actionButtonText}>Try Again</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// ============================================
// DELIVERY CARD COMPONENT
// ============================================
function DeliveryCard({ delivery, statusColor, onStartDelivery }) {
  return (
    <View style={[styles.deliveryCard, { borderLeftColor: statusColor }]}>
      {/* Header: Order Number and Status */}
      <View style={styles.cardHeader}>
        <Text style={styles.orderNumber}>{delivery.orderNumber}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusColor + "20", borderColor: statusColor },
          ]}
        >
          <Text style={[styles.statusText, { color: statusColor }]}>
            {delivery.status}
          </Text>
        </View>
      </View>

      {/* Customer Name */}
      <Text style={styles.customerName}>{delivery.customerName}</Text>

      {/* Address */}
      <Text style={styles.address}>📍 {delivery.address}</Text>

      {/* COD Amount (if applicable) */}
      {delivery.codAmount > 0 && (
        <Text style={styles.codAmount}>💰 ₱{delivery.codAmount} COD</Text>
      )}

      {/* Large Start Delivery Button */}
      <TouchableOpacity
        style={[styles.startButton, { backgroundColor: statusColor }]}
        onPress={() => onStartDelivery(delivery)}
      >
        <Text style={styles.startButtonText}>
          {delivery.status === DeliveryStatus.COMPLETED
            ? "✓ Completed"
            : delivery.status === DeliveryStatus.ARRIVED
            ? "Complete Delivery"
            : "Start Delivery"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ============================================
// STYLES
// ============================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header Styles
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },

  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },

  statsBox: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 50,
  },

  statsText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  // Map Placeholder Styles
  mapPlaceholder: {
    height: 140,
    backgroundColor: "#E0F2FE",
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#0EA5E9",
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 16,
  },

  mapPlaceholderText: {
    fontSize: 48,
    marginBottom: 8,
  },

  mapPlaceholderLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0369A1",
  },

  // ScrollView Styles
  scrollView: {
    flex: 1,
  },

  deliveriesContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },

  // Delivery Card Styles
  deliveryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderLeftWidth: 5,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  // Card Header
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  orderNumber: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Customer Name
  customerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 6,
  },

  // Address
  address: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
    marginBottom: 10,
  },

  // COD Amount
  codAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#059669",
    marginBottom: 14,
  },

  // Start Delivery Button
  startButton: {
    borderRadius: 12,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },

  startButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  // Scan Button Container - Bottom Fixed
  scanButtonContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },

  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EC4899",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },

  scanButtonIcon: {
    fontSize: 24,
    marginRight: 10,
  },

  scanButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  // Scanner Modal Styles
  scannerContainer: {
    flex: 1,
    backgroundColor: "#000",
  },

  scannerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#1F2937",
    borderBottomWidth: 1,
    borderBottomColor: "#374151",
  },

  scannerCloseButton: {
    fontSize: 28,
    color: "#9CA3AF",
    fontWeight: "300",
    width: 30,
  },

  scannerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  cameraContainer: {
    flex: 1,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },

  camera: {
    flex: 1,
    width: "100%",
  },

  scanningFrame: {
    position: "absolute",
    width: 280,
    height: 280,
    borderWidth: 3,
    borderColor: "#EC4899",
    borderRadius: 12,
    backgroundColor: "transparent",
  },

  scanningHint: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    fontSize: 14,
    color: "#FCA5D0",
    fontWeight: "600",
    textAlign: "center",
  },

  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  permissionText: {
    fontSize: 16,
    color: "#FCA5D0",
    textAlign: "center",
    fontWeight: "600",
  },

  permissionRetryButton: {
    marginTop: 16,
    backgroundColor: "#EC4899",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },

  permissionRetryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },

  // Manual Entry Section
  manualEntrySection: {
    backgroundColor: "#1F2937",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#374151",
  },

  manualEntryLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },

  manualEntryHint: {
    fontSize: 11,
    color: "#9CA3AF",
    marginBottom: 10,
  },

  manualInput: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#374151",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#FFFFFF",
    fontSize: 13,
    marginBottom: 10,
    minHeight: 60,
    textAlignVertical: "top",
  },

  manualSubmitButton: {
    backgroundColor: "#EC4899",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },

  manualSubmitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  // Manual Entry Full Container (replaces camera view)
  manualEntryFullContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
  },

  manualEntryContent: {
    width: "100%",
    backgroundColor: "#1F2937",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#374151",
  },

  // Scanner Actions
  scannerActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },

  actionButton: {
    flex: 1,
    backgroundColor: "#374151",
    borderRadius: 12,
    paddingVertical: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  testButton: {
    backgroundColor: "#3B82F6",
  },

  resetButton: {
    backgroundColor: "#10B981",
  },

  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
