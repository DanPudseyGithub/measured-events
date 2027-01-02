<?php
/**
 * Theme helpers (inc/helpers.php).
 *
 * @package MeasuredEvents\Tests
 */

namespace MeasuredEvents\Tests;

use Brain\Monkey\Functions;
use PHPUnit\Framework\Attributes\DataProvider;
use WP_Block;

final class HelpersTest extends TestCase {

	protected function setUp(): void {
		parent::setUp();
		Functions\when( 'wp_parse_args' )->alias(
			static fn( array $args, array $defaults ): array => array_merge( $defaults, $args )
		);
	}

	// -- measured_events_unique_id() ----------------------------------------

	public function test_unique_ids_count_up_from_two(): void {
		// The ids used are remembered for the whole request (and test run),
		// so this base is used by this test only.
		$this->assertSame( 'unique-test', measured_events_unique_id( 'unique-test' ) );
		$this->assertSame( 'unique-test-2', measured_events_unique_id( 'unique-test' ) );
		$this->assertSame( 'unique-test-3', measured_events_unique_id( 'unique-test' ) );
	}

	public function test_an_id_that_looks_numbered_is_still_unique(): void {
		$this->assertSame( 'terms-test-2', measured_events_unique_id( 'terms-test-2' ) );
		$this->assertSame( 'terms-test', measured_events_unique_id( 'terms-test' ) );
		// terms-test-2 is taken, so the next one skips it.
		$this->assertSame( 'terms-test-3', measured_events_unique_id( 'terms-test' ) );
	}

	// -- measured_events_focal_position() -----------------------------------

	/** @return array<string, array{mixed, string}> */
	public static function focalPoints(): array {
		return array(
			'centre'        => array( array( 'x' => 0.5, 'y' => 0.5 ), 'object-position:50% 50%' ),
			'corner'        => array( array( 'x' => 0, 'y' => 1 ), 'object-position:0% 100%' ),
			'rounded'       => array( array( 'x' => 0.33333, 'y' => 0.66667 ), 'object-position:33.33% 66.67%' ),
			'strings'       => array( array( 'x' => '0.25', 'y' => '0.75' ), 'object-position:25% 75%' ),
			'missing y'     => array( array( 'x' => 0.2 ), 'object-position:20% 50%' ),
			'empty'         => array( array(), 'object-position:50% 50%' ),
			'not an array'  => array( null, 'object-position:50% 50%' ),
			'object'        => array( (object) array( 'x' => 0.1, 'y' => 0.9 ), 'object-position:10% 90%' ),
		);
	}

	#[DataProvider( 'focalPoints' )]
	public function test_focal_position( mixed $focal, string $expected ): void {
		$this->assertSame( $expected, measured_events_focal_position( $focal ) );
	}

	// -- measured_events_enum_attribute() -----------------------------------

	private function block( array $attributes ): WP_Block {
		$block             = new WP_Block();
		$block->name       = 'measured/test';
		$block->block_type = (object) array(
			'title'      => 'Test block',
			'attributes' => $attributes,
		);

		return $block;
	}

	public function test_enum_attribute(): void {
		$block = $this->block(
			array(
				'variant' => array(
					'enum'    => array( 'default', 'weddings' ),
					'default' => 'default',
				),
			)
		);

		$this->assertSame( 'weddings', measured_events_enum_attribute( array( 'variant' => 'weddings' ), $block ) );
		$this->assertSame( 'default', measured_events_enum_attribute( array(), $block ), 'Missing: the default.' );
		$this->assertSame( 'default', measured_events_enum_attribute( array( 'variant' => 'gold' ), $block ), 'Not in the enum: the default.' );
		$this->assertSame( 'default', measured_events_enum_attribute( array( 'variant' => '<script>' ), $block ) );
		$this->assertSame( '', measured_events_enum_attribute( array( 'theme' => 'x' ), $block, 'theme' ), 'Unknown attribute: empty.' );
	}

	public function test_block_title(): void {
		$this->assertSame( 'Test block', measured_events_block_title( $this->block( array() ) ) );

		$untitled             = new WP_Block();
		$untitled->name       = 'measured/untitled';
		$untitled->block_type = (object) array();
		$this->assertSame( 'measured/untitled', measured_events_block_title( $untitled ) );
	}

	// -- measured_events_image() --------------------------------------------

	/**
	 * Expect one wp_get_attachment_image() call and capture its attributes.
	 *
	 * @param string $return What it returns.
	 * @return \ArrayObject<string, mixed> Filled with the attributes once called.
	 */
	private function expectImage( string $return = '<img>' ): \ArrayObject {
		$captured = new \ArrayObject();

		Functions\expect( 'wp_get_attachment_image' )
			->once()
			->andReturnUsing(
				static function ( int $id, string $size, bool $icon, array $attr ) use ( $captured, $return ): string {
					$captured->exchangeArray( $attr + array( '_id' => $id, '_size' => $size ) );
					return $return;
				}
			);

		return $captured;
	}

	public function test_no_image_id_gives_no_markup(): void {
		Functions\expect( 'wp_get_attachment_image' )->never();

		$this->assertSame( '', measured_events_image( 0 ) );
	}

	public function test_images_are_lazy_by_default(): void {
		$attr = $this->expectImage();

		measured_events_image( 7 );

		$this->assertSame(
			array(
				'sizes'    => '100vw',
				'loading'  => 'lazy',
				'decoding' => 'async',
				'_id'      => 7,
				'_size'    => 'full',
			),
			$attr->getArrayCopy(),
			'No alt attribute: WordPress uses the Media Library text.'
		);
	}

	public function test_a_priority_image_loads_eagerly_at_high_priority(): void {
		$attr = $this->expectImage();

		measured_events_image( 7, array( 'priority' => true ) );

		$this->assertSame( 'eager', $attr['loading'] );
		$this->assertSame( 'high', $attr['fetchpriority'] );
	}

	public function test_a_decorative_image_keeps_its_empty_alt(): void {
		$attr = $this->expectImage();

		measured_events_image( 7, array( 'alt' => '' ) );

		$this->assertArrayHasKey( 'alt', $attr );
		$this->assertSame( '', $attr['alt'] );
	}

	public function test_class_hidden_focal_and_size(): void {
		$attr = $this->expectImage();

		measured_events_image(
			7,
			array(
				'class'  => 'measured-hero__image',
				'hidden' => true,
				'focal'  => array( 'x' => 0.25, 'y' => 0.75 ),
				'size'   => 'large',
				'sizes'  => '50vw',
			)
		);

		$this->assertSame( 'measured-hero__image', $attr['class'] );
		$this->assertSame( 'true', $attr['aria-hidden'] );
		$this->assertSame( 'object-position:25% 75%', $attr['style'] );
		$this->assertSame( 'large', $attr['_size'] );
		$this->assertSame( '50vw', $attr['sizes'] );
	}

	public function test_figure_wraps_the_image(): void {
		$this->expectImage( '<img src="a.jpg">' );

		$this->assertSame(
			'<figure class="measured-panel__media"><img src="a.jpg"></figure>',
			measured_events_image( 7, array( 'figure' => 'measured-panel__media' ) )
		);
	}

	public function test_a_missing_attachment_gives_no_figure(): void {
		$this->expectImage( '' );

		$this->assertSame( '', measured_events_image( 7, array( 'figure' => 'measured-panel__media' ) ) );
	}
}
