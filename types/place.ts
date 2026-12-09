export interface Place {
  _id: string;
  name: string;
  address?: string;
  naverMap?: string;
  kakaomMap?: string;
  googleMap?: string;
  visible?: boolean;
  color?: string;
}
