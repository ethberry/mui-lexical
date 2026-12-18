import type { FC } from "react";
import { createPortal } from "react-dom";

import { EditorPlugin, useEditorPluginContext, useRegisterEditorPlugin } from "../editor/context/index.js";
import { useModal } from "../editor/hooks/useModal.js";
import { ImagesPlugin } from "../editor/plugins/ImagesPlugin/index.js";
import { VideoPlugin } from "../editor/plugins/VideoPlugin/index.js";
import { ImageButton } from "../editor/ui/ImageButton/index.js";
import { VideoButton } from "../editor/ui/VideoButton/index.js";

// @ethberry/mui-lexical/media: images and video with their toolbar buttons; the component picker of ExtrasPlugin offers
// images while this plugin is mounted
export const MediaPlugin: FC = () => {
  const { activeEditor, insertSlot } = useEditorPluginContext();
  const [modal, showModal] = useModal();
  useRegisterEditorPlugin(EditorPlugin.MEDIA);

  return (
    <>
      <ImagesPlugin />
      <VideoPlugin />
      {insertSlot &&
        createPortal(
          <>
            <ImageButton activeEditor={activeEditor} showModal={showModal} />
            <VideoButton activeEditor={activeEditor} showModal={showModal} />
          </>,
          insertSlot,
        )}
      {modal}
    </>
  );
};
