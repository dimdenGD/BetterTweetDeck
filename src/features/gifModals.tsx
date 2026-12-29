import './gifModals.css';

import React from 'react';

import {FullscreenModal} from '../components/fullscreenModalWrapper';
import {maybeSetOverlayColorForMediaUrlInChirp} from '../helpers/colorHelpers';
import {closeFullscreenModal, openFullscreenModal} from '../helpers/modalHelpers';
import {getChirpFromElement} from '../helpers/tweetdeckHelpers';
import {makeBTDModule} from '../types/btdCommonTypes';

export const setupGifModals = makeBTDModule(({TD, settings, jq}) => {
  jq(document).on('uiCloseModal', closeFullscreenModal);

  jq(document).on('click', 'video.js-media-gif', (e) => {
    const target = e.target instanceof HTMLVideoElement && e.target;

    if (!target) {
      return;
    }

    if (!target.closest('[data-key]')) {
      return;
    }

    const chirpData = getChirpFromElement(TD, target);

    if (!chirpData) {
      return;
    }

    const {chirp, extra} = chirpData;

    const videoUrl = target.currentSrc || target.src;
    const gifEntity = chirp.entities.media.find(
      (media) =>
        media.type === 'animated_gif' &&
        media.video_info.variants.some((variant) => variant.url === videoUrl)
    );
    if (!gifEntity) {
      return;
    }

    e.stopPropagation();
    e.preventDefault();

    const column = TD.controller.columnManager.get(extra.columnKey);

    openFullscreenModal(
      <FullscreenModal
        onClose={closeFullscreenModal}
        tweetMarkup={chirp.renderInMediaGallery()}
        onTweetClick={(event) => {
          const pubsub = jq as JQueryStatic & {
            publish(topic: string, args: unknown[]): void;
          };
          pubsub.publish('chirp/click', [event, chirp, column]);
        }}>
        <video className="btd-gif-preview" autoPlay loop src={videoUrl}></video>
      </FullscreenModal>
    );
    if (settings.useModernFullscreenImage) {
      maybeSetOverlayColorForMediaUrlInChirp(chirp, gifEntity.media_url_https);
    }
  });
});
