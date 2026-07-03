import { CONFIG } from 'src/config-global';

import { ConversionImagesView } from 'src/sections/overview/conversion-images';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Conversion image details - ${CONFIG.appName}`}</title>
      <meta
        name="description"
        content="The starting point for your next project with Minimal UI Kit, built on the newest version of Material-UI ©, ready to be customized to your style"
      />
      <meta name="keywords" content="react,material,kit,application,dashboard,admin,template" />

      <ConversionImagesView />
    </>
  );
}
