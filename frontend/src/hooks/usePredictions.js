import { useEffect, useState } from "react";
import axios from "axios";

export default function usePredictions(patientId) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!patientId) return;

    axios
      .get(`http://127.0.0.1:8000/predict/${patientId}`)
      .then(res => setData(res.data))
      .catch(console.error);
  }, [patientId]);

  return data;
}
