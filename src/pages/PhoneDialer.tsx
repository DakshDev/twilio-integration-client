// import { Device, Call } from "@twilio/voice-sdk";
// import { useEffect, useState } from "react";
// import api from "../api";

// export default function PhoneDialer() {
//   const [device, setDevice] = useState<Device | null>(null);
//   const [status, setStatus] = useState("Offline");

//   // 1. Initialize Device
//   const initPhone = async () => {
//     // Backend se token mangwayein
//     const response = await api.post(
//       "https://damageable-pedagogically-joesph.ngrok-free.dev/twilio/token",
//       { tenantId: "string" },
//       { withCredentials: true },
//     );
//     console.log(response);
//     const { token } = await response.data;

//     const newDevice = new Device(token, {
//       codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU], // Opus best quality deta hai
//     });

//     // Event Listeners
//     newDevice.on("registered", () => setStatus("Ready"));
//     newDevice.on("incoming", (call) => {
//       // UI me popup show karein
//       if (window.confirm(`Incoming call from ${call.parameters.From}. Accept?`)) {
//         call.accept();
//       } else {
//         call.reject();
//       }
//     });

//     await newDevice.register();
//     setDevice(newDevice);
//   };

//   // 2. Outbound Call
//   const makeCall = async (phoneNumber: string) => {
//     if (!device) return;
//     console.log(phoneNumber);
//     // Params backend webhook ke paas jayenge
//     const call = await device.connect({
//       params: { To: phoneNumber },
//     });

//     call.on("disconnect", () => console.log("Call ended"));
//   };

//   useEffect(() => {
//     (() => {
//       return () => device?.destroy(); // Cleanup
//     })();
//   }, [device]);

//   return (
//     <div>
//       <button onClick={initPhone}>Init Call</button>
//       <p>Status: {status}</p>
//       <button onClick={() => makeCall("+919876543210")}>Call Customer</button>
//     </div>
//   );
// }

import { Device, Call } from "@twilio/voice-sdk";
import { useEffect, useState, useRef } from "react";
import api from "../api";

export default function PhoneDialer() {
  const [status, setStatus] = useState("Offline");
  // Use a ref to keep track of the device instance without triggering re-renders
  const deviceRef = useRef<Device | null>(null);

  const initPhone = async () => {
    if (deviceRef.current) {
      deviceRef.current.destroy();
    }

    try {
      console.log("Fetching token...");
      const response = await api.post(
        "https://damageable-pedagogically-joesph.ngrok-free.dev/twilio/token",
        { tenantId: "string" },
        {
          withCredentials: true,
          // 1. Bypass ngrok warning page
          headers: { "ngrok-skip-browser-warning": "69420" },
        },
      );

      const { token } = response.data;

      // 2. Validate token existence before using
      if (!token) {
        throw new Error("Backend returned empty token. Response: " + JSON.stringify(response.data));
      }
      //   console.log("Token received (first 10 chars):", token.substring(0, 10) + "...");

      const newDevice = new Device(token, {
        codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU],
        // 3. Enable debug logs to see exact Twilio handshake failure
        logLevel: 1,
      });

      newDevice.on("registered", () => {
        // console.log("Twilio Registered Successfully");
        setStatus("Ready");
      });

      newDevice.on("error", (error) => {
        console.error("Twilio Device Error:", error);
        // 4. Handle specific 53000 logic
        if (error.code === 53000) {
          console.error("Signaling Error: Check Firewall, AdBlockers, or System Time.");
        }
        setStatus("Error");
      });

      // ... (rest of your event listeners)

      await newDevice.register();
      deviceRef.current = newDevice;
    } catch (err) {
      console.error("Failed to initialize device:", err);
      setStatus("Setup Failed");
    }
  };

  const makeCall = async (phoneNumber: string) => {
    if (!deviceRef.current) {
      console.error("Device not initialized");
      return;
    }

    try {
      const call = await deviceRef.current.connect({
        params: { To: phoneNumber },
      });

      call.on("disconnect", () => console.log("Call ended"));
    } catch (error) {
      console.error("Call connection failed", error);
    }
  };

  // Cleanup on unmount only
  useEffect(() => {
    return () => {
      if (deviceRef.current) {
        console.log("Destroying device on unmount");
        deviceRef.current.destroy();
      }
    };
  }, []);

  return (
    <div>
      <button onClick={initPhone}>Init Call</button>
      <p>Status: {status}</p>
      <button onClick={() => makeCall("+919876543210")}>Call Customer</button>
    </div>
  );
}
