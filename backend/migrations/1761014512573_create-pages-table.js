/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('pages', {
    id: 'id',
    project_id: {
      type: 'integer',
      notNull: true,
      references: '"projects"(id)',
      onDelete: 'CASCADE',
    },
    page_number: { type: 'integer', notNull: true },
    filename: { type: 'varchar(255)', notNull: true },
    filepath: { type: 'varchar(255)', notNull: true },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  pgm.sql(`
    CREATE TRIGGER update_pages_updated_at
    BEFORE UPDATE ON pages
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TRIGGER IF EXISTS update_pages_updated_at ON pages;');
  pgm.dropTable('pages');
};
