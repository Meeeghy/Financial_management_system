"""Add phone and profile pic to user

Revision ID: a0dfe15e87ea
Revises: b0db14166def
Create Date: 2026-05-14 01:21:14.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a0dfe15e87ea'
down_revision: Union[str, None] = 'b0db14166def'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('phone_number', sa.String(), nullable=True))
    op.add_column('users', sa.Column('profile_picture_url', sa.String(), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'profile_picture_url')
    op.drop_column('users', 'phone_number')
