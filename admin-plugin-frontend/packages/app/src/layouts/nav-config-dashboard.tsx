import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

export type NavItem = {
  title: string;
  path: string;
  icon: React.ReactNode;
  info?: React.ReactNode;
};

export const navData = [
  {
    title: 'Dashboard',
    path: '/',
    icon: icon('ic-analytics'),
  },
  {
    title: 'Plugins detail',
    path: '/plugin',
    icon: icon('ic-plugin'),
  },
  {
    title: 'Meta title details',
    path: '/meta-title',
    icon: icon('ic-title'),
  },
  {
    title: 'Meta description details',
    path: '/meta-description',
    icon: icon('ic-title'),
  },
  {
    title: 'Meta keyword details',
    path: '/meta-keyword',
    icon: icon('ic-title'),
  },
  {
    title: 'Alternative image details',
    path: '/alternative-image',
    icon: icon('ic-alt-image'),
  },
  {
    title: 'Converting images to webp',
    path: '/image-webp',
    icon: icon('ic-alt-image'),
  },
  {
    title: 'Offers',
    path: '/offers-products',
    icon: icon('ic-product'),
  },
  {
    title: 'Tokens',
    path: '/tokens',
    icon: icon('ic-badge-solid'),
  },
];
