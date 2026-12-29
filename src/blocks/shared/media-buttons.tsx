/**
 * WordPress dependencies
 */
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';

export interface Media {
	id: number;
	url: string;
}

interface Props {
	id: number;
	url: string;
	types: string[];
	chooseLabel: string;
	replaceLabel: string;
	removeLabel: string;
	onSelect: ( media: Media ) => void;
	onRemove: () => void;
}

/**
 * Choose / Replace / Remove buttons for one media attribute (block sidebar).
 *
 * @param props              Component props.
 * @param props.id           Attachment ID.
 * @param props.url          Attachment URL.
 * @param props.types        Allowed media types.
 * @param props.chooseLabel  Button label with no media.
 * @param props.replaceLabel Button label with media.
 * @param props.removeLabel  Remove button label.
 * @param props.onSelect     Called with the chosen media.
 * @param props.onRemove     Called when the media is removed.
 */
export function MediaButtons( {
	id,
	url,
	types,
	chooseLabel,
	replaceLabel,
	removeLabel,
	onSelect,
	onRemove,
}: Props ) {
	return (
		<>
			<MediaUploadCheck>
				<MediaUpload
					onSelect={ onSelect }
					allowedTypes={ types }
					value={ id }
					render={ ( { open }: { open: () => void } ) => (
						<Button
							__next40pxDefaultSize
							variant="secondary"
							onClick={ open }
						>
							{ url ? replaceLabel : chooseLabel }
						</Button>
					) }
				/>
			</MediaUploadCheck>
			{ url && (
				<Button
					__next40pxDefaultSize
					variant="tertiary"
					isDestructive
					onClick={ onRemove }
				>
					{ removeLabel }
				</Button>
			) }
		</>
	);
}
