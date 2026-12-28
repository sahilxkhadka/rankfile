import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';

const ToggleGroup = (props: ToggleGroupPrimitive.Props) => <ToggleGroupPrimitive data-slot="toggle-group" {...props} />;
const ToggleGroupItem = (props: TogglePrimitive.Props) => <TogglePrimitive data-slot="toggle-group-item" {...props} />;

export { ToggleGroup, ToggleGroupItem };
