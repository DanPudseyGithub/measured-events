/**
 * Required fields for a block.
 *
 * While any required field is empty the block shows what is missing (in the
 * sidebar and on the canvas) and the post cannot be saved or published:
 * the hook holds an editor saving lock until everything is filled in.
 */

/**
 * WordPress dependencies
 */
import { Notice } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { useEffect } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Hold a saving lock while `missing` is not empty.
 *
 * @param clientId Block client ID (names the lock).
 * @param missing  Labels of the empty required fields.
 */
export function useRequiredFields( clientId: string, missing: string[] ): void {
	const { lockPostSaving, unlockPostSaving } = useDispatch( editorStore );
	const lockName = `measured-required-${ clientId }`;
	const isMissing = missing.length > 0;

	useEffect( () => {
		if ( isMissing ) {
			lockPostSaving( lockName );
		} else {
			unlockPostSaving( lockName );
		}

		return () => {
			unlockPostSaving( lockName );
		};
	}, [ isMissing, lockName, lockPostSaving, unlockPostSaving ] );
}

interface NoticeProps {
	missing: string[];
}

/**
 * Sidebar notice listing the empty required fields.
 *
 * @param props         Component props.
 * @param props.missing Labels of the empty required fields.
 */
export function RequiredFieldsNotice( { missing }: NoticeProps ) {
	if ( ! missing.length ) {
		return null;
	}

	return (
		<Notice status="warning" isDismissible={ false }>
			<p>
				{ __(
					'Fill in the required fields to save this page:',
					'measured-events'
				) }
			</p>
			<ul style={ { listStyle: 'disc', paddingInlineStart: '1.25em' } }>
				{ missing.map( ( label ) => (
					<li key={ label }>{ label }</li>
				) ) }
			</ul>
		</Notice>
	);
}

/**
 * Short canvas badge, e.g. "3 required fields missing".
 *
 * @param props         Component props.
 * @param props.missing Labels of the empty required fields.
 */
export function RequiredFieldsBadge( { missing }: NoticeProps ) {
	if ( ! missing.length ) {
		return null;
	}

	return (
		<p className="measured-required-badge">
			{ sprintf(
				/* translators: %d: number of empty required fields. */
				__( 'Required fields missing: %d', 'measured-events' ),
				missing.length
			) }
		</p>
	);
}

/**
 * Plain text of a RichText value (string or RichTextData).
 *
 * @param value RichText value.
 */
export function plainText( value: unknown ): string {
	return String( value ?? '' )
		.replace( /<[^>]*>/g, '' )
		.replace( /&nbsp;/g, ' ' )
		.trim();
}

interface InnerBlock {
	attributes: Record< string, unknown >;
	innerBlocks: InnerBlock[];
}

/**
 * Whether any of these blocks (or their inner blocks) contains text.
 *
 * @param blocks Blocks to check.
 */
export function blocksHaveText( blocks: InnerBlock[] ): boolean {
	return blocks.some(
		( block ) =>
			plainText( block.attributes.content ) !== '' ||
			blocksHaveText( block.innerBlocks )
	);
}
