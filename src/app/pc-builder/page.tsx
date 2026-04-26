import SystemBuilder from "../../components/SystemBuilder";

export default function PcBuilderPage() {
  return (
    <SystemBuilder
      type="PC"
      title="PC Builder"
      subtitle="Select CPU, motherboard, RAM, storage, casing, power supply and accessories. BuildHut checks socket, RAM type, form factor and power compatibility as you build."
    />
  );
}
