// import type { SubmitEvent } from "react";
// import api from "./api";
import PhoneDialer from "./pages/PhoneDialer";

function App() {
  // const submitHandler = async (e: SubmitEvent<HTMLFormElement>) => {
  //   e.preventDefault();
  //   const resp = await api.post("https://damageable-pedagogically-joesph.ngrok-free.dev");
  //   console.log(resp);
  // };
  return (
    <div>
      <PhoneDialer />
      {/* <form onSubmit={(e) => submitHandler(e)}>
        <input type="text" defaultValue={"+923361116133"} name="number" />
        <button type="submit">call now</button>
      </form> */}
    </div>
  );
}

export default App;
